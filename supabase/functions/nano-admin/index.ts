import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
});
const encoder = new TextEncoder();
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
async function hmac(message: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message)));
}
async function issueToken(secret: string) {
  const payload = b64url(encoder.encode(JSON.stringify({role:'nano_admin', exp:Math.floor(Date.now()/1000)+8*60*60, nonce:crypto.randomUUID()})));
  return `${payload}.${b64url(await hmac(payload,secret))}`;
}
async function validToken(token: string, secret: string) {
  try {
    const [payload, signature] = token.split('.'); if(!payload||!signature) return false;
    const expected=await hmac(payload,secret), supplied=fromB64url(signature);
    if(expected.length!==supplied.length) return false;
    let diff=0; for(let i=0;i<expected.length;i++) diff|=expected[i]^supplied[i];
    if(diff!==0) return false;
    const data=JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    return data.role==='nano_admin' && data.exp > Math.floor(Date.now()/1000);
  } catch { return false; }
}
Deno.serve(async (req) => {
  if(req.method==='OPTIONS') return new Response('ok',{headers:cors});
  if(req.method!=='POST') return json({error:'روش درخواست پشتیبانی نمی‌شود.'},405);
  const pin=Deno.env.get('NANO_ADMIN_PIN');
  const sessionSecret=Deno.env.get('NANO_ADMIN_SESSION_SECRET');
  const url=Deno.env.get('SUPABASE_URL');
  const secretMapRaw=Deno.env.get('SUPABASE_SECRET_KEYS');
  if(!pin||!sessionSecret||!url||!secretMapRaw) return json({error:'تنظیمات سمت سرور کامل نشده است.'},503);
  let secretKey=''; try { secretKey=JSON.parse(secretMapRaw).default; } catch {}
  if(!secretKey) return json({error:'کلید محرمانه سمت سرور در دسترس نیست.'},503);
  let body:any; try { body=await req.json(); } catch { return json({error:'درخواست نامعتبر است.'},400); }
  if(body.action==='login') {
    const supplied=String(body.pin??'');
    if(supplied.length!==pin.length) return json({error:'رمز ورود درست نیست.'},401);
    let diff=0; for(let i=0;i<pin.length;i++) diff|=pin.charCodeAt(i)^supplied.charCodeAt(i);
    if(diff!==0) return json({error:'رمز ورود درست نیست.'},401);
    return json({token:await issueToken(sessionSecret),expires_in:28800});
  }
  const auth=req.headers.get('authorization')||'';
  const token=auth.startsWith('Bearer ')?auth.slice(7):'';
  if(!await validToken(token,sessionSecret)) return json({error:'نشست مدیریت معتبر نیست؛ دوباره وارد شوید.'},401);
  const db=createClient(url,secretKey,{auth:{persistSession:false,autoRefreshToken:false}});
  try {
    switch(body.action) {
      case 'verify': return json({ok:true});
      case 'list_ideas': {
        const {data,error}=await db.from('ideas').select('id,full_name,invention_title,description,field,created_at,status').order('created_at',{ascending:false});
        if(error) throw error; return json({data});
      }
      case 'get_approved': {
        const {data,error}=await db.from('ideas').select('id,full_name,invention_title').eq('status','approved').order('created_at',{ascending:false});
        if(error) throw error; return json({data});
      }
      case 'set_status': {
        const id=String(body.id||''), status=String(body.status||'');
        if(!id || !['pending','approved','rejected'].includes(status)) return json({error:'اطلاعات تغییر وضعیت معتبر نیست.'},400);
        const {error}=await db.from('ideas').update({status}).eq('id',id);
        if(error) throw error; return json({ok:true});
      }
      case 'get_winners': {
        const {data,error}=await db.from('nano_winners').select('place,idea_id');
        if(error) throw error; return json({data});
      }
      case 'set_winners': {
        const winners=Array.isArray(body.winners)?body.winners:[];
        if(winners.some((w:any)=>![1,2,3].includes(Number(w.place)) || !w.idea_id) || new Set(winners.map((w:any)=>Number(w.place))).size!==winners.length || new Set(winners.map((w:any)=>String(w.idea_id))).size!==winners.length) return json({error:'رتبه‌ها یا آثار انتخاب‌شده تکراری یا نامعتبر هستند.'},400);
        if(winners.length){
          const ids=winners.map((w:any)=>String(w.idea_id));
          const {data:approved,error:checkError}=await db.from('ideas').select('id').eq('status','approved').in('id',ids);
          if(checkError) throw checkError;
          if((approved||[]).length!==ids.length) return json({error:'فقط آثار تأییدشده می‌توانند برنده شوند.'},400);
        }
        const {error:deleteError}=await db.from('nano_winners').delete().gte('place',1).lte('place',3);
        if(deleteError) throw deleteError;
        if(winners.length){const rows=winners.map((w:any)=>({place:Number(w.place),idea_id:String(w.idea_id)}));const {error}=await db.from('nano_winners').insert(rows);if(error) throw error;}
        return json({ok:true});
      }
      default: return json({error:'عملیات ناشناخته است.'},400);
    }
  } catch(err) {
    console.error('nano-admin operation failed',err);
    return json({error:'عملیات انجام نشد. تنظیمات پایگاه داده را بررسی کنید.'},500);
  }
});
