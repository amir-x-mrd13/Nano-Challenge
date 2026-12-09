document.addEventListener('DOMContentLoaded',()=>{
 const api=window.NanoAdmin,login=document.getElementById('loginPanel'),panel=document.getElementById('submissionsPanel');
 if(!api||!login||!panel)return;
 const form=document.getElementById('loginForm'),lm=document.getElementById('loginMessage'),msg=document.getElementById('adminMessage'),rows=document.getElementById('ideasRows');
 const say=(el,t,bad=false)=>{el.textContent=t;el.classList.remove('hidden');el.style.borderColor=bad?'#a94b59':'';};
 async function session(){
  if(api.hasSession()) { try { await api.verify(); login.classList.add('hidden');panel.classList.remove('hidden');await load();return; } catch { sessionStorage.removeItem('nanoAdminSessionV1'); } }
  panel.classList.add('hidden');login.classList.remove('hidden');
 }
 form.addEventListener('submit',async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;say(lm,'در حال بررسی رمز...');try{await api.login(document.getElementById('adminPin').value);form.reset();await session();}catch(err){say(lm,err.message||'ورود انجام نشد.',true);}finally{b.disabled=false;}});
 async function load(){say(msg,'در حال دریافت آثار...');rows.replaceChildren();try{const {data=[]}=await api.listIdeas();say(msg,`${data.length} اثر دریافت شد.`);if(!data.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=7;td.className='empty';td.textContent='هنوز اثری ثبت نشده است.';tr.append(td);rows.append(tr);return;}for(const idea of data){const tr=document.createElement('tr');for(const v of [idea.full_name,idea.invention_title,idea.description,idea.field||'—',new Date(idea.created_at).toLocaleString('fa-IR'),idea.status==='pending'?'در انتظار بررسی':idea.status==='approved'?'تأییدشده':'ردشده']){const td=document.createElement('td');td.textContent=v??'—';tr.append(td);}const actions=document.createElement('td');if(idea.status!=='approved')actions.append(action('تأیید','approved',idea.id));if(idea.status!=='rejected')actions.append(action('رد','rejected',idea.id));if(idea.status!=='pending')actions.append(action('بازگردانی','pending',idea.id));tr.append(actions);rows.append(tr);}}catch(err){say(msg,err.message||'دریافت آثار ممکن نشد.',true);}}
 function action(label,status,id){const b=document.createElement('button');b.type='button';b.className='btn secondary';b.style.margin='3px';b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await api.setStatus(id,status);await load();}catch(err){say(msg,err.message||'تغییر وضعیت انجام نشد.',true);b.disabled=false;}};return b;}
 document.getElementById('refreshButton').onclick=load;document.getElementById('logoutButton').onclick=()=>api.logout();
 // Refresh periodically so new student submissions appear without manual reload.
 setInterval(()=>{if(api.hasSession()&&!document.hidden)load();},12000);
 session();
});
