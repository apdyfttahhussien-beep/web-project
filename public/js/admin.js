const body = document.getElementById('bookings-body');   // 1

async function loadBookings() {
  const response = await fetch('/api/bookings');
  const data = await response.json();
  body.textContent = '';

  if (!response.ok) {
    body.insertRow().insertCell().textContent = data.message;
    return;
  }

  for (const b of data) {
    const row = body.insertRow();
    const values = [b.full_name, b.suit_name, b.rental_date, b.return_date, b.total_price, b.status];
    for (const value of values) row.insertCell().textContent = value;

    const actions = row.insertCell();
    for (const status of ['confirmed', 'returned', 'cancelled']) {
      const button = document.createElement('button');
      button.textContent = status;
      button.onclick = () => updateStatus(b.id, status);
      actions.appendChild(button);
    }
  }
}

async function updateStatus(id, status) {
  await fetch('/api/bookings/' + id, {
    method: 'PUT',                             // 2
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  loadBookings();                                       // 3
}

loadBookings();