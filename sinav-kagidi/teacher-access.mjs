const login = document.getElementById('teacherLogin');
const form = document.getElementById('teacherLoginForm');
const status = document.getElementById('teacherLoginStatus');
const workspace = document.getElementById('examWorkspace');
const submit = form.querySelector('button');

async function auth(payload) {
  const endpoint = window.OKULIVA_AUTH_ENDPOINT;
  if (!endpoint) throw new Error('Okuliva giriş servisine ulaşılamıyor.');
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ ...payload, area: 'teacher' }),
  });
  const result = await response.json().catch(() => null);
  return { response, result };
}

async function showWorkspace() {
  const { response, result } = await auth({ action: 'session' });
  if (![200, 401, 403].includes(response.status)) {
    throw new Error('Okuliva giriş servisine ulaşılamıyor.');
  }
  if (!response.ok || !result?.ok || result.role !== 'teacher') return false;
  if (!window.PDFLib) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('./vendor/pdf-lib.min.js', import.meta.url).href;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('Sınav aracı yüklenemedi.')); };
      document.head.append(script);
    });
  }
  await import('./app.mjs');
  login.hidden = true;
  workspace.hidden = false;
  return true;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  submit.disabled = true;
  status.textContent = 'Hesap doğrulanıyor…';
  try {
    const { response, result } = await auth({
      action: 'login',
      username: form.elements.username.value.trim(),
      password: form.elements.password.value,
    });
    if (!response.ok || !result?.ok) {
      throw new Error(result?.error || 'Öğretmen girişi başarısız oldu.');
    }
    form.reset();
    if (!(await showWorkspace())) {
      throw new Error('Oturum doğrulanamadı. Adresi doğrudan tarayıcıda açıp tekrar giriş yapın.');
    }
  } catch (error) {
    status.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('teacherSignOut').addEventListener('click', async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const { response } = await auth({ action: 'logout' });
    if (!response.ok) throw new Error('Çıkış işlemi tamamlanamadı.');
    window.location.reload();
  } catch {
    document.getElementById('notice').textContent = 'Çıkış işlemi tamamlanamadı. Yeniden deneyin.';
    button.disabled = false;
  }
});

try {
  await showWorkspace();
  status.textContent = '';
} catch (error) {
  status.textContent = error.message;
} finally {
  submit.disabled = false;
}
