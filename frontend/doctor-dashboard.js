const APPOINTMENT_API = "http://127.0.0.1:5000/api/appointments";
const AVAILABILITY_API = "http://127.0.0.1:5000/api/availability";

const doctorAppointmentList = document.getElementById("doctorAppointmentList");

const doctorToday = document.getElementById("doctorToday");
const doctorWaiting = document.getElementById("doctorWaiting");
const doctorCompleted = document.getElementById("doctorCompleted");
const doctorEmergency = document.getElementById("doctorEmergency");

const availabilityForm = document.getElementById("availabilityForm");
const availabilityList = document.getElementById("availabilityList");

const loggedUser = JSON.parse(localStorage.getItem("medislotUser"));
const doctorName = document.getElementById("doctorName");

if (!loggedUser || loggedUser.role !== "Doctor") {
  alert("Please login as Doctor first");
  window.location.href = "login.html";
}

if (doctorName) {
  doctorName.innerText = loggedUser.name;
}

function loadProfile() {
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");

  if (profileName) profileName.innerText = loggedUser.name;
  if (profileEmail) profileEmail.innerText = loggedUser.email;
}

function sameText(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

async function updateAppointmentStatus(id, status) {
  const res = await fetch(`${APPOINTMENT_API}/status/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });

  const data = await res.json();
  alert(data.message);
  loadDoctorAppointments();
}

async function deleteAvailability(id) {
  const ok = confirm("Are you sure you want to delete this availability?");
  if (!ok) return;

  const res = await fetch(`${AVAILABILITY_API}/${id}`, {
    method: "DELETE"
  });

  const data = await res.json();
  alert(data.message);
  loadAvailability();
}

async function loadDoctorAppointments() {
  try {
    const res = await fetch(APPOINTMENT_API);
    const appointments = await res.json();

    const doctorAppointments = appointments.filter(item =>
      sameText(item.doctorEmail, loggedUser.email) || sameText(item.doctor, loggedUser.name)
    );

    doctorToday.innerText = doctorAppointments.length;
    doctorWaiting.innerText = doctorAppointments.filter(
      item => item.status === "Pending" || item.status === "Confirmed"
    ).length;
    doctorCompleted.innerText = doctorAppointments.filter(
      item => item.status === "Completed"
    ).length;
    doctorEmergency.innerText = doctorAppointments.filter(
      item => item.priority === "Emergency"
    ).length;

    doctorAppointmentList.innerHTML = "";

    if (doctorAppointments.length === 0) {
      doctorAppointmentList.innerHTML = "<p>No appointments found for you.</p>";
      return;
    }

    doctorAppointments.sort((a, b) => {
      if (a.priority === "Emergency" && b.priority !== "Emergency") return -1;
      if (a.priority !== "Emergency" && b.priority === "Emergency") return 1;
      return 0;
    });

    doctorAppointments.forEach((item) => {
      const div = document.createElement("div");
      div.className = "appointment";

      div.innerHTML = `
        <div>
          <h3>${item.patientName}</h3>
          <p>${item.time} • ${item.department} • ${item.priority}</p>
          <small>Date: ${item.date} | Status: ${item.status}</small>
          <br>
          ${
            item.status !== "Completed" && item.status !== "Cancelled"
              ? `
                <button onclick="updateAppointmentStatus('${item._id}', 'Completed')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#15803d;color:white;cursor:pointer;">Complete</button>
                <button onclick="updateAppointmentStatus('${item._id}', 'Cancelled')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#dc2626;color:white;cursor:pointer;">Cancel</button>
              `
              : ""
          }
        </div>

        <span class="${
          item.status === "Completed"
            ? "confirmed"
            : item.status === "Cancelled"
            ? "pending"
            : item.priority === "Emergency"
            ? "emergency-tag"
            : "pending"
        }">
          ${item.status === "Cancelled" ? "Cancelled" : item.priority === "Emergency" ? "Emergency" : item.status}
        </span>
      `;

      doctorAppointmentList.appendChild(div);
    });

  } catch (error) {
    doctorAppointmentList.innerHTML = "<p>Failed to load appointments.</p>";
    console.log(error);
  }
}

async function loadAvailability() {
  try {
    const res = await fetch(`${AVAILABILITY_API}/${loggedUser.email}`);
    const data = await res.json();

    availabilityList.innerHTML = "<h3 style='margin-bottom:12px;color:#0a367a;'>My Availability</h3>";

    if (data.length === 0) {
      availabilityList.innerHTML += "<p>No availability saved yet.</p>";
      return;
    }

    data.forEach(item => {
      const div = document.createElement("div");
      div.className = "appointment";

      div.innerHTML = `
        <div>
          <h3>${item.date}</h3>
          <p>${item.startTime} - ${item.endTime}</p>
          <small>Slot Duration: ${item.slotDuration}</small>
          <br>
          <button onclick="deleteAvailability('${item._id}')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#dc2626;color:white;cursor:pointer;">Delete Availability</button>
        </div>
        <span class="confirmed">Available</span>
      `;

      availabilityList.appendChild(div);
    });

  } catch (error) {
    availabilityList.innerHTML = "<p>Failed to load availability.</p>";
    console.log(error);
  }
}

if (availabilityForm) {
  availabilityForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const availabilityData = {
      doctorName: loggedUser.name,
      doctorEmail: loggedUser.email,
      date: document.getElementById("availableDate").value,
      startTime: document.getElementById("startTime").value,
      endTime: document.getElementById("endTime").value,
      slotDuration: document.getElementById("slotDuration").value
    };

    const res = await fetch(`${AVAILABILITY_API}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(availabilityData)
    });

    const data = await res.json();
    alert(data.message || "Availability saved");

    availabilityForm.reset();
    loadAvailability();
  });
}

loadProfile();
loadDoctorAppointments();
loadAvailability();