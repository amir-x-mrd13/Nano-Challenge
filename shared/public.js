document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('ideaForm');
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = document.getElementById('formMessage');
      const submitButton = form.querySelector('button[type="submit"]');
      const setMessage = (text, isError = false) => {
        message.textContent = text;
        message.classList.remove('hidden');
        message.style.borderColor = isError ? '#a94b59' : '';
      };
      if (!window.nanoSupabase) return setMessage('ارتباط با سرویس ثبت ایده برقرار نشد. صفحه را تازه‌سازی کنید.', true);
      submitButton.disabled = true;
      submitButton.textContent = 'در حال ثبت...';
      const payload = {
        full_name: document.getElementById('student').value.trim(),
        invention_title: document.getElementById('title').value.trim(),
        description: document.getElementById('idea').value.trim(),
        field: document.getElementById('field').value,
        status: 'pending'
      };
      try {
        const { error } = await window.nanoSupabase.from('ideas').insert(payload);
        if (error) throw error;
        form.reset();
        setMessage('ایده شما با موفقیت ثبت شد و پس از بررسی مدیران نتیجه آن اعلام می‌شود.');
      } catch (error) {
        console.error('Idea submission failed:', error);
        setMessage('ثبت ایده انجام نشد. اتصال اینترنت و تنظیمات Supabase را بررسی کنید و دوباره تلاش کنید.', true);
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'ثبت ایده';
      }
    });
  }

  const ideasList = document.getElementById('ideasList');
  if (ideasList && window.nanoSupabase) {
    loadApprovedIdeas(ideasList);
  }
});

async function loadApprovedIdeas(container) {
  container.innerHTML = '<div class="note">در حال دریافت آثار تأییدشده...</div>';
  const { data, error } = await window.nanoSupabase
    .from('ideas')
    .select('id, invention_title, description, field, created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Approved ideas load failed:', error);
    container.innerHTML = '<div class="note">دریافت آثار ممکن نشد. لطفاً بعداً دوباره تلاش کنید.</div>';
    return;
  }
  if (!data || data.length === 0) {
    container.innerHTML = '<div class="note">هنوز اثری برای نمایش عمومی تأیید نشده است.</div>';
    return;
  }
  container.replaceChildren(...data.map((idea) => {
    const card = document.createElement('article');
    card.className = 'card';
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = idea.field || 'ایده نانو';
    const title = document.createElement('h3'); title.textContent = idea.invention_title;
    const description = document.createElement('p'); description.textContent = idea.description;
    card.append(tag, title, description);
    return card;
  }));
}
