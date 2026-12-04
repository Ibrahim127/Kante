
import { hashPassword } from "../../js/hashpassword.js";

const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("login_email").value.trim().toLowerCase();
  const password = document.getElementById("login_password").value;
  const hashedPassword = await hashPassword(password);

  const response = await fetch(
    `http://localhost:3000/users?email=${encodeURIComponent(email)}`
  );
  const users = await response.json();

  const user = users.find(
    (u) => u.email.toLowerCase() === email && u.password === hashedPassword
  );

  if (!user) {
    alert("Invalid email or password");
    location.reload()
    return;
  }

  if (user.isActive === false) {
    alert("Your account has been banned Email Us at ibrahimkhaled1810@gmail.com for appeal");
    return;
  }



      window.location.href = "../successful/success.html";
   

});

