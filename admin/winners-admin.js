document.addEventListener('DOMContentLoaded', async () => {
 const api=window.NanoAdmin,login=document.getElementById('winnerLogin'),panel=document.getElementById('winnerPanel'),msg=document.getElementById('winnerMessage');
 const showError=t=>{msg.textContent=t;};
 async function init(){
  try{await api.verify();login.classList.add('hidden');panel.classList.remove('hidden');await load();}
  catch{panel.classList.add('hidden');login.classList.remove('hidden');}
 }
 document.getElementById('winnerLoginForm')?.addEventListener('submit',async e=>{e.preventDefault();const b=e.currentTarget.querySelector('button');b.disabled=true;try{await api.login(document.getElementById('winnerPin').value);e.currentTarget.reset();await init();}catch(err){login.querySelector('p').textContent=err.message||'ورود انجام نشد.';}finally{b.disabled=false;}});
 async function load(){
  try{
   const [{data:ideas=[]},{data:wins=[]}]=await Promise.all([api.getApproved(),api.getWinners()]);
   for(let place=1;place<=3;place++){
    const sel=document.getElementById('place'+place);sel.replaceChildren(new Option('انتخاب اثر تأییدشده',''));
    for(const idea of ideas){const op=new Option(`${idea.full_name} — ${idea.invention_title}`,idea.id);sel.add(op);}
    const current=wins.find(x=>x.place===place);if(current)sel.value=current.idea_id;
   }
   showError(`${ideas.length} اثر تأییدشده برای انتخاب وجود دارد.`);
  }catch(err){showError(err.message||'دریافت اطلاعات ناموفق بود.');}
 }
 document.getElementById('saveWinners').addEventListener('click',async()=>{
  const button=document.getElementById('saveWinners');button.disabled=true;
  try{const selected=[1,2,3].map(p=>({place:p,idea_id:document.getElementById('place'+p).value})).filter(x=>x.idea_id);if(new Set(selected.map(x=>x.idea_id)).size!==selected.length)throw new Error('هر اثر فقط می‌تواند یک رتبه داشته باشد.');await api.setWinners(selected);showError('رتبه‌ها با موفقیت ذخیره و در صفحه عمومی منتشر شدند.');}
  catch(e){showError(e.message||'ذخیره رتبه‌ها انجام نشد.');}finally{button.disabled=false;}
 });
 init();
});
