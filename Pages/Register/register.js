

import { apiRequest } from "../../js/shared.js";

if(localStorage.getItem("token")){
  window.location.replace("../mainpage/mainpage.html");
}
const form = document.getElementById("RegisterForm");

form.addEventListener("submit", async (e) => {
  try {
    e.preventDefault();

    const accountType = form.querySelector('input[name="accountType"]:checked')?.value;
    
    if (!accountType) {
      alert("Please select an account type.");
      return;
    }
    
    const payload = {
      name: document.getElementById("RegisterFullName").value.trim(),
      email: document.getElementById("email_register").value.trim().toLowerCase(),
      password: document.getElementById("password_register").value,
      userType: accountType,
      gender: document.getElementById("GenderRegister").value.trim(),
      dateOfBirth: document.getElementById("DateRegister").value,
      role: "user",
      isActive: true,
    };

    const data = await apiRequest("/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    console.log("Registered successfully:", data);

    form.reset();

    window.location.href = "../login/login.html";
  } catch (error) {
    if (error.data) {
      alert(error.data);
      return;
    }
    console.error("Error connecting to json-server:", error);
  }
});
