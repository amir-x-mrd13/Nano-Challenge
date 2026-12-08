document.addEventListener('DOMContentLoaded', () => {
  const client = window.nanoSupabase;
  const loginPanel = document.getElementById('loginPanel');
  const submissionsPanel = document.getElementById('submissionsPanel');
  if (!loginPanel || !submissionsPanel || !client) return;
  const loginForm = document.getElementById('loginForm');
  const loginMessage = document.getElementById('loginMessage');
  const adminMessage = document.getElementById('adminMessage');
  const rows = document.getElementById('ideasRows');
  const say = (el, text, error = false) => { el.textContent = text; el.classList.remove('hidden'); el.style.borderColor = error ? '#a94b59' : ''; };

  async function checkSession() {
    const { data: { session } } = await client.auth.getSession();
    if (session) await loadIdeas();
    else { submissionsPanel.classList.add('hidden'); loginPanel.classList.remove('hidden'); }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = loginForm.querySelector('button'); button.disabled = true;
    say(loginMessage, 'در حال ورود...');
    const { error } = await client.auth.signInWithPassword({
      email: document.getElementById('adminEmail').value.trim(),
      password: document.getElementById('adminPassword').value
    });
    button.disabled = false;
    if (error) return say(loginMessage, 'ورود انجام نشد. ایمیل، رمز عبور و دسترسی مدیر را بررسی کنید.', true);
    await loadIdeas();
  });

  async function loadIdeas() {
    loginPanel.classList.add('hidden'); submissionsPanel.classList.remove('hidden');
    say(adminMessage, 'در حال دریافت ایده‌ها...'); rows.replaceChildren();
    const { data, error } = await client.from('ideas').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error(error);
      say(adminMessage, 'دسترسی مدیر تأیید نشد یا دریافت اطلاعات با خطا روبه‌رو شد. ابتدا اسکریپت امن مدیران را اجرا و حساب مدیر را ثبت کنید.', true);
      return;
    }
    say(adminMessage, `${data.length} ایده دریافت شد.`);
    if (!data.length) { const tr=document.createElement('tr'); const td=document.createElement('td'); td.colSpan=7; td.className='empty'; td.textContent='هنوز ایده‌ای ثبت نشده است.'; tr.append(td); rows.append(tr); return; }
    for (const idea of data) {
      const tr = document.createElement('tr');
      for (const value of [idea.full_name, idea.invention_title, idea.description, idea.field || '—', new Date(idea.created_at).toLocaleString('fa-IR'), idea.status]) {
        const td=document.createElement('td'); td.textContent=value; tr.append(td);
      }
      const actions=document.createElement('td');
      if (idea.status !== 'approved') actions.append(makeAction('تأیید', 'approved', idea.id));
      if (idea.status !== 'rejected') actions.append(makeAction('رد', 'rejected', idea.id));
      if (idea.status !== 'pending') actions.append(makeAction('بازگردانی به انتظار', 'pending', idea.id));
      tr.append(actions); rows.append(tr);
    }
  }

  function makeAction(label, status, id) {
    const button=document.createElement('button'); button.type='button'; button.className='btn secondary'; button.style.margin='3px'; button.textContent=label;
    button.addEventListener('click', async () => {
      button.disabled=true;
      const { error } = await client.from('ideas').update({ status }).eq('id', id);
      if (error) { console.error(error); say(adminMessage, 'تغییر وضعیت انجام نشد. مجوز مدیر را بررسی کنید.', true); button.disabled=false; return; }
      await loadIdeas();
    });
    return button;
  }

  document.getElementById('logoutButton').addEventListener('click', async () => {
    await client.auth.signOut(); await checkSession();
  });
  checkSession();
});
