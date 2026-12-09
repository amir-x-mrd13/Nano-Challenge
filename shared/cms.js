(()=>{
const KEY='nanoCmsContentV1', HIST='nanoCmsHistoryV1', TRASH='nanoCmsTrashV1', ANN='nanoCmsAnnouncementsV1', WIN='nanoCmsWinnersV1';
const pages={
 home:{label:'صفحه اصلی',items:[['heroTitle','عنوان اصلی','h1'],['heroText','متن معرفی',' .hero p'],['eyebrow','برچسب بالای عنوان','.hero .eyebrow'],['cta1','متن دکمه اول','.hero a.btn:first-child'],['cta2','متن دکمه دوم','.hero a.btn.secondary'],['deadline','مهلت پیشنهادی','.stats .stat:nth-child(1) strong'],['score','امتیاز کل','.stats .stat:nth-child(2) strong'],['ranks','تعداد رتبه‌ها','.stats .stat:nth-child(3) strong']]},
 competition:{label:'صفحه مسابقه',items:[['eyebrow','برچسب صفحه','.pagehead .eyebrow'],['title','عنوان مسابقه','.pagehead h1'],['subtitle','توضیح زیر عنوان','.pagehead p'],['topic','موضوع اصلی','.panel h2'],['intro','توضیح موضوع','.panel p']]},
 submit:{label:'صفحه ارسال ایده',items:[['eyebrow','برچسب صفحه','.pagehead .eyebrow'],['title','عنوان صفحه','.pagehead h1'],['subtitle','توضیح فرم','.pagehead p'],['button','متن دکمه ارسال','#ideaForm button']]},
 ideas:{label:'صفحه آثار',items:[['eyebrow','برچسب صفحه','.pagehead .eyebrow'],['title','عنوان صفحه','.pagehead h1'],['subtitle','توضیح صفحه','.pagehead p'],['notice','یادداشت پایین صفحه','.note']]},
 winners:{label:'صفحه برگزیدگان',items:[['eyebrow','برچسب صفحه','.pagehead .eyebrow'],['title','عنوان صفحه','.pagehead h1'],['subtitle','توضیح صفحه','.pagehead p']]},
 about:{label:'صفحه درباره ما',items:[['eyebrow','برچسب صفحه','.pagehead .eyebrow'],['title','عنوان صفحه','.pagehead h1'],['subtitle','توضیح زیر عنوان','.pagehead p'],['missionTitle','عنوان هدف ما','.panel h2'],['missionText','متن هدف ما','.panel p']]}
};
const read=(k,fb)=>{try{return JSON.parse(localStorage.getItem(k))??fb}catch{return fb}};
function apply(){const data=read(KEY,{}), page=location.pathname.split('/').pop().replace('.html','');const cfg=pages[page];if(!cfg)return;for(const [id,,sel] of cfg.items){const el=document.querySelector(sel);if(el&&data[page]?.[id]!=null)el.textContent=data[page][id];}}
function announce(){const data=read(ANN,[]);const host=document.querySelector('#publicAnnouncements');if(host&&data.length)host.innerHTML=data.filter(x=>!x.deleted).map(x=>`<article class="card"><span class="tag">اطلاعیه</span><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p></article>`).join('');}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function winners(){if(!location.pathname.endsWith('/winners.html'))return;const w=read(WIN,null);if(!w)return;const cards=document.querySelectorAll('main .cards .card');w.forEach((v,i)=>{if(cards[i]){const h=cards[i].querySelector('h2'),p=cards[i].querySelector('p');if(h)h.textContent=v.name||'در انتظار اعلام';if(p)p.textContent=v.idea||'نام برنده پس از داوری درج می‌شود.';}})}
document.addEventListener('DOMContentLoaded',()=>{apply();announce();});
window.NanoCMS={pages,read,save:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),keys:{KEY,HIST,TRASH,ANN,WIN},esc};
})();