(() => {
  const endpoint = 'https://tycjxyyeifcqsmvalzti.supabase.co/functions/v1/nano-admin';
  const TOKEN_KEY = 'nanoAdminSessionV1';
  async function call(action, payload={}) {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const headers = {'Content-Type':'application/json','apikey':'sb_publishable_3B_6cQVlfRFzv7WiZy1uow_T_wZB94U'};
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(endpoint, {method:'POST',headers,body:JSON.stringify({action,...payload})});
    let result={}; try { result=await response.json(); } catch {}
    if (!response.ok || result.error) throw new Error(result.error || 'ارتباط با بخش مدیریت برقرار نشد.');
    return result;
  }
  window.NanoAdmin = {
    login: async pin => { const r=await call('login',{pin}); sessionStorage.setItem(TOKEN_KEY,r.token); return r; },
    logout: () => { sessionStorage.removeItem(TOKEN_KEY); location.href='submissions.html'; },
    hasSession: () => !!sessionStorage.getItem(TOKEN_KEY),
    verify: () => call('verify'),
    listIdeas: () => call('list_ideas'),
    setStatus: (id,status) => call('set_status',{id,status}),
    getWinners: () => call('get_winners'),
    getApproved: () => call('get_approved'),
    setWinners: winners => call('set_winners',{winners})
  };
})();
