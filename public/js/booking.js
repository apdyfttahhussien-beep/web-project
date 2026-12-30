const form = document.getElementById('booking-form');


async function loadOptions() {
  const response = await fetch('/api/suits');             
  const suits = await response.json();
  for (const suit of suits) {
    const option = new Option(suit.name, suit.id);    
    form.suit_id.add(option);
  }
}
loadOptions();

form.addEventListener("submit", async(event)=>{
event.preventDefault();
 const response = await fetch('/api/bookings',{
    method:"POST",
  headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      
      suit_id: form.suit_id.value,
      rental_date: form.rental_date.value,
      return_date: form.return_date.value,
      delivery:form.delivery.value
    })
 })
  const data = await response.json();
   const message = document.getElementById('message');
if(response.ok){
   message.textContent = 'Booked! Total: ' + data.total + ' birr';
} else {
  message.textContent = data.message;
}
})