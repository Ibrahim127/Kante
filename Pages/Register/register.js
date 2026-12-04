

const form = document.getElementById("RegisterForm");
let payload = {};


async function hashPassword(plainPassword) {
  const data = new TextEncoder().encode(plainPassword);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}



form.addEventListener("submit", async (e) => {
  try {
    e.preventDefault();
    const email = document.getElementById("email_register").value.toLowerCase().trim();
    const response = await fetch(`http://localhost:3000/users?email=${encodeURIComponent(email)}`);
    const existingUsers = await response.json();

    if (existingUsers.length > 0) {
      alert("this email is already registered");
      return;
    }
    
  const password = document.getElementById("password_register").value
  

  let passwordvalue = await hashPassword(password)


    payload = {
      name: document.getElementById("RegisterFullName").value.trim(),
      email: email,
      password: passwordvalue,
      gender: document.getElementById("GenderRegister").value.trim(),
      dateOfBirth: document.getElementById("DateRegister").value
    };

    console.log("sending payload");

    const createResponse = await fetch("http://localhost:3000/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!createResponse.ok) {
      throw new Error(`Failed to register user: ${createResponse.status}`);
    }

    const createdUser = await createResponse.json();
    console.log("Registered successfully:", createdUser);

    let info = document.createElement("p")
    info.textContent = "You have registered successfully! redirecting to login"
    info.style.color = "green"

    let rightSectionContent =document.getElementById("rightSectionContent")
    rightSectionContent.appendChild(info)


    form.reset();
   
     setTimeout(() => {
      window.location.href = "../login/login.html";
    }, 3000);

  } catch (error) {
    console.error("Error connecting to json-server:", error);
  }
});
