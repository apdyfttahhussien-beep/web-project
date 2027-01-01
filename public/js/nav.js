async function updateNav() {
  const response = await fetch('/api/me');   // 1
  const user = response.ok ? await response.json() : null;

  const login = document.querySelector('nav a[href="login.html"]');
  const register = document.querySelector('nav a[href="register.html"]');
  const admin = document.querySelector('nav a[href="admin.html"]');

  if (admin && (!user || user.role !== 'admin')) admin.remove();

  if (user) {
    if (register) register.remove();
    if (login) {
      login.textContent = 'Logout';
      login.href = '#';
      login.addEventListener('click', async (event) => {
        event.preventDefault();
        await fetch('/api/logout', { method: 'POST' });   // 2 and 3
        location.href = 'login.html';
      });
    }
  }
}

updateNav();