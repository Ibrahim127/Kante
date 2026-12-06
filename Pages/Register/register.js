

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

    const response = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data);
      return;
    }

    console.log("Registered successfully:", data);

    const info = document.createElement("p");
    info.textContent = "You have registered successfully! redirecting to login";
    info.style.color = "green";

    const rightSectionContent = document.getElementById("rightSectionContent");
    rightSectionContent.appendChild(info);

    form.reset();

    setTimeout(() => {
      window.location.href = "../login/login.html";
    }, 3000);
  } catch (error) {
    console.error("Error connecting to json-server:", error);
  }
});
