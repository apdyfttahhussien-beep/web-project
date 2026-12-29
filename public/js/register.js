const form = document.getElementById('register-form');

form.addEventListener('submit', async (event) => {
  event.preventDefault(); 

  const response = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      full_name: form.full_name.value,
      email: form.email.value,
      password: form.password.value
    })
  });

  const data = await response.json();
  document.getElementById('message').textContent = data.message;
});