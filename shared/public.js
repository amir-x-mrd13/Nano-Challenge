document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('ideaForm');
  const client = window.nanoSupabase;
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = document.getElementById('formMessage');
      const button = form.querySelector('button[type=submit]');
      const show = (text, error=false) => { message.textContent=text; message.classList.remove('hidden'); message.style.borderColor=error?'#a94b59':''; };
      if (!client) return show('اتصال به سامانه برقرار نشد. صفحه را تازه‌سازی کنید.', true);
      const payload = { full_name: document.getElementById('student').value.trim(), invention_title: document.getElementById('title').value.trim(), description: document.getElementById('idea').value.trim(), field: document.getElementById('field').value, status: 'pending' };
      if (payload.full_name.length < 2 || payload.invention_title.length < 2 || payload.description.length < 10) return show('لطفاً اطلاعات را کامل‌تر وارد کنید.', true);
      button.disabled=true; button.textContent='در حال ثبت...';
      try {
        const { error } = await client.from('ideas').insert(payload);
        if (error) throw error;
        form.reset(); show('ایده شما با موفقیت ثبت شد و پس از بررسی مدیران نتیجه آن اعلام می‌شود.');
      } catch (err) { console.error('Idea submission failed:', err); show('ثبت ایده انجام نشد. تنظیمات پایگاه داده یا اتصال اینترنت را بررسی کنید.', true); }
      finally { button.disabled=false; button.textContent='ثبت ایده'; }
    });
  }
  const list=document.getElementById('ideasList'); if(list && client) loadApprovedIdeas(list);
  const winners=document.getElementById('publicWinners'); if(winners && client) loadPublicWinners(winners);
});
async function loadApprovedIdeas(container) {
  container.innerHTML='<div class="note">در حال دریافت آثار تأییدشده...</div>';
  const {data,error}=await window.nanoSupabase.from('ideas').select('id,invention_title,description,field,created_at').eq('status','approved').order('created_at',{ascending:false});
  if(error){console.error(error);container.innerHTML='<div class="note">دریافت آثار ممکن نشد. لطفاً بعداً دوباره تلاش کنید.</div>';return;}
  if(!data?.length){container.innerHTML='<div class="note">هنوز اثری برای نمایش عمومی تأیید نشده است.</div>';return;}
  container.replaceChildren(...data.map(idea=>{const card=document.createElement('article');card.className='card';const tag=document.createElement('span');tag.className='tag';tag.textContent=idea.field||'ایده نانو';const title=document.createElement('h3');title.textContent=idea.invention_title;const desc=document.createElement('p');desc.textContent=idea.description;card.append(tag,title,desc);return card;}));
}


async function loadPublicWinners(container) {
 const {data,error}=await window.nanoSupabase.from('nano_winners').select('place, ideas(full_name,invention_title)').order('place');
 if(error){console.error('Winners load failed:',error);return;}
 const medals={1:'🥇',2:'🥈',3:'🥉'};
 const cards=[...container.querySelectorAll('.card')];
 for(let place=1;place<=3;place++){
  const card=cards[place-1];if(!card)continue;
  const winner=(data||[]).find(x=>x.place===place);const h=card.querySelector('h2'),p=card.querySelector('p');
  if(h)h.textContent=winner?.ideas?.full_name||'در انتظار اعلام';
  if(p)p.textContent=winner?.ideas?.invention_title||'نام برنده پس از داوری درج می‌شود.';
 }
}
