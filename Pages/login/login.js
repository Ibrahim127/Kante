const form = document.getElementById("loginForm");

if(localStorage.getItem("token")){
  if(localStorage.getItem("role") === "admin"){
    window.location.replace("../admin/admin.html");
  } else {
    window.location.replace("../mainpage/mainpage.html");
  }
}



form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("login_email").value.trim().toLowerCase();
  const password = document.getElementById("login_password").value;

  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      alert("Invalid email or password");
      location.reload();
      return;
    }

    const { accessToken ,user } = await response.json();
    if (user.isActive === false) {
      alert("Your account has been banned Email Us at ibrahimkhaled1810@gmail.com for appeal");
      return;
    }

    localStorage.setItem("token", accessToken);

    localStorage.setItem("user" , user.name)
    localStorage.setItem("role", user.role || "user");
    
    localStorage.setItem("userType" , user.userType)
    if(user.userType=="seller")
    localStorage.setItem("sellerID" , user.id)
    else 
      localStorage.setItem("userID" , user.id)

    if (user.role === "admin") {
      window.location.href = "../admin/admin.html";
      return;
    }

    window.location.href = "../successful/success.html";
  } catch (error) {
    console.error("Error connecting to json-server:", error);
  }
});
