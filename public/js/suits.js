async function loadSuits() {
  const response = await fetch('/api/suits');          // 1
  const suits = await response.json();           // 2
  const list = document.getElementById('suits-list');  // 3

  for (const suit of suits) {
    const card = document.createElement('div');
    card.className = 'suit-card';
    card.innerHTML = '<img><div class="suit-info"><h3></h3><p></p><h4></h4><a href="booking.html" class="rent-btn">Rent Now</a></div>';
    card.querySelector('img').src = suit.image;
    card.querySelector('h3').textContent = suit.name;
    card.querySelector('p').textContent = suit.description;
    card.querySelector('h4').textContent = suit.price_per_day + ' birr / Day';  // 4
    list.appendChild(card);
  }
}

loadSuits();

