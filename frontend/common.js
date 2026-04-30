function getLoggedUser() {
  return JSON.parse(localStorage.getItem("medislotUser"));
}

function protectPage(requiredRole) {
  const user = getLoggedUser();

  if (!user) {
    alert("Please login first");
    window.location.href = "login.html";
    return;
  }

  if (user.role !== requiredRole) {
    alert("Access denied! Please login with correct role.");
    logout();
  }
}

function logout() {
  localStorage.removeItem("medislotUser");
  localStorage.removeItem("medislotToken");
  window.location.href = "login.html";
}

function goLogin() {
  window.location.href = "login.html";
}

function goToDashboard() {
  const user = getLoggedUser();

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  if (user.role === "Patient") {
    window.location.href = "patient-dashboard.html";
  } else if (user.role === "Doctor") {
    window.location.href = "doctor-dashboard.html";
  } else if (user.role === "Admin") {
    window.location.href = "admin-dashboard.html";
  } else {
    window.location.href = "login.html";
  }
}

function scrollToSection(id) {
  const section = document.getElementById(id);
  if (section) {
    section.scrollIntoView({ behavior: "smooth" });
  }
}