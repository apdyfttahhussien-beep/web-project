const form = document.getElementById("login-form");
form.addEventListener("submit",async(event)=>{
event.preventDefault();
body.textContent="";
const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      
      email: form.email.value,
      password: form.password.value
    })
   

  });
 const data = await response.json();
 if(response.ok){
    location.href='index.html'
 }
 else{

 
  document.getElementById('message').textContent = data.message;}

})


