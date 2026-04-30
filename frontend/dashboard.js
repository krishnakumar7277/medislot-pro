const APPOINTMENT_API = "http://127.0.0.1:5000/api/appointments";
const DOCTOR_API = "http://127.0.0.1:5000/api/doctors";
const AVAILABILITY_API = "http://127.0.0.1:5000/api/availability";
const NOTIFICATION_API = "http://127.0.0.1:5000/api/notifications";

const appointmentForm = document.getElementById("appointmentForm");
const appointmentList = document.getElementById("appointmentList");
const departmentSelect = document.getElementById("department");
const doctorSelect = document.getElementById("doctor");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");

const loggedUser = JSON.parse(localStorage.getItem("medislotUser"));
const patientName = document.getElementById("patientName");

if (!loggedUser || loggedUser.role !== "Patient") {
  alert("Please login as Patient first");
  window.location.href = "login.html";
}

patientName.innerText = loggedUser.name;

let allDoctors = [];
let allAvailability = [];
let allAppointments = [];

function makeSlots(start, end, durationText) {
  const duration = parseInt(durationText);
  const slots = [];

  let [sh, sm] = start.split(":").map(Number);
  let [eh, em] = end.split(":").map(Number);

  let startMin = sh * 60 + sm;
  let endMin = eh * 60 + em;

  while (startMin + duration <= endMin) {
    const sH = String(Math.floor(startMin / 60)).padStart(2, "0");
    const sM = String(startMin % 60).padStart(2, "0");

    const next = startMin + duration;
    const eH = String(Math.floor(next / 60)).padStart(2, "0");
    const eM = String(next % 60).padStart(2, "0");

    slots.push(`${sH}:${sM} - ${eH}:${eM}`);
    startMin = next;
  }

  return slots;
}

function loadProfile() {
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const profileRole = document.getElementById("profileRole");

  if (profileName) profileName.innerText = loggedUser.name;
  if (profileEmail) profileEmail.innerText = loggedUser.email;
  if (profileRole) profileRole.innerText = loggedUser.role;
}

async function loadNotifications() {
  const notificationList = document.getElementById("notificationList");
  if (!notificationList) return;

  try {
    const res = await fetch(`${NOTIFICATION_API}/${loggedUser.email}`);
    const notifications = await res.json();

    notificationList.innerHTML = "";

    if (notifications.length === 0) {
      notificationList.innerHTML = "<p>No notifications found.</p>";
      return;
    }

    notifications.forEach((item) => {
      const div = document.createElement("div");
      div.className = "appointment";

      div.innerHTML = `
        <div>
          <h3>Notification</h3>
          <p>${item.message}</p>
          <small>${new Date(item.createdAt).toLocaleString()}</small>
        </div>
        <span class="confirmed">New</span>
      `;

      notificationList.appendChild(div);
    });

  } catch (error) {
    notificationList.innerHTML = "<p>Failed to load notifications.</p>";
    console.log(error);
  }
}

async function loadDoctors() {
  const res = await fetch(DOCTOR_API);
  allDoctors = await res.json();

  departmentSelect.innerHTML = "";
  doctorSelect.innerHTML = "";

  if (allDoctors.length === 0) {
    departmentSelect.innerHTML = `<option>No departments available</option>`;
    doctorSelect.innerHTML = `<option>No doctors available</option>`;
    return;
  }

  const departments = [...new Set(allDoctors.map(doc => doc.department))];

  departments.forEach(dept => {
    const option = document.createElement("option");
    option.value = dept;
    option.innerText = dept;
    departmentSelect.appendChild(option);
  });

  showDoctorsByDepartment(departments[0]);
}

function showDoctorsByDepartment(dept) {
  doctorSelect.innerHTML = "";

  const doctors = allDoctors.filter(doc => doc.department === dept);

  doctors.forEach(doc => {
    const option = document.createElement("option");
    option.value = doc.name;
    option.innerText = doc.name;
    option.setAttribute("data-email", doc.email);
    doctorSelect.appendChild(option);
  });

  loadAvailableSlots();
}

async function loadAvailableSlots() {
  const selectedDoctor = doctorSelect.options[doctorSelect.selectedIndex];
  if (!selectedDoctor) return;

  const doctorEmail = selectedDoctor.getAttribute("data-email");
  const selectedDate = dateInput.value;

  timeSelect.innerHTML = `<option>Select available slot</option>`;

  if (!selectedDate) return;

  const avRes = await fetch(AVAILABILITY_API);
  allAvailability = await avRes.json();

  const apRes = await fetch(APPOINTMENT_API);
  allAppointments = await apRes.json();

  const doctorAvailability = allAvailability.filter(a =>
    a.doctorEmail === doctorEmail && a.date === selectedDate
  );

  const bookedSlots = allAppointments
    .filter(a =>
      a.doctorEmail === doctorEmail &&
      a.date === selectedDate &&
      a.status !== "Cancelled"
    )
    .map(a => a.time);

  if (doctorAvailability.length === 0) {
    timeSelect.innerHTML = `<option>No slot available</option>`;
    return;
  }

  timeSelect.innerHTML = "";

  doctorAvailability.forEach(item => {
    const slots = makeSlots(item.startTime, item.endTime, item.slotDuration);

    slots.forEach(slot => {
      if (!bookedSlots.includes(slot)) {
        const option = document.createElement("option");
        option.value = slot;
        option.innerText = slot;
        timeSelect.appendChild(option);
      }
    });
  });

  if (timeSelect.innerHTML === "") {
    timeSelect.innerHTML = `<option>All slots booked</option>`;
  }
}

departmentSelect.addEventListener("change", function () {
  showDoctorsByDepartment(this.value);
});

doctorSelect.addEventListener("change", loadAvailableSlots);
dateInput.addEventListener("change", loadAvailableSlots);

async function loadAppointments() {
  const res = await fetch(APPOINTMENT_API);
  const appointments = await res.json();

  const myAppointments = appointments.filter(
    item => item.patientEmail === loggedUser.email
  );

  document.getElementById("patientTotal").innerText = myAppointments.length;
  document.getElementById("patientUpcoming").innerText =
    myAppointments.filter(a => a.status === "Confirmed" || a.status === "Pending").length;
  document.getElementById("patientCompleted").innerText =
    myAppointments.filter(a => a.status === "Completed").length;
  document.getElementById("patientEmergency").innerText =
    myAppointments.filter(a => a.priority === "Emergency").length;

  appointmentList.innerHTML = "";

  if (myAppointments.length === 0) {
    appointmentList.innerHTML = "<p>No appointments found.</p>";
    return;
  }

  myAppointments.forEach(item => {
    const div = document.createElement("div");
    div.className = "appointment";

    div.innerHTML = `
      <div>
        <h3>${item.doctor}</h3>
        <p>${item.department} • ${item.date} • ${item.time} • ${item.priority}</p>
        <small>Status: ${item.status}</small>
        <br>
        ${
          item.status !== "Cancelled" && item.status !== "Completed"
            ? `<button onclick="cancelAppointment('${item._id}')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#dc2626;color:white;cursor:pointer;">Cancel</button>`
            : ""
        }
      </div>

      <span class="${
        item.status === "Cancelled"
          ? "pending"
          : item.status === "Completed"
          ? "confirmed"
          : item.priority === "Emergency"
          ? "emergency-tag"
          : "confirmed"
      }">
        ${
          item.status === "Cancelled"
            ? "Cancelled"
            : item.status === "Completed"
            ? "Completed"
            : item.priority === "Emergency"
            ? "Priority"
            : item.status
        }
      </span>
    `;

    appointmentList.appendChild(div);
  });
}

async function cancelAppointment(id) {
  const confirmCancel = confirm("Are you sure you want to cancel this appointment?");
  if (!confirmCancel) return;

  const res = await fetch(`${APPOINTMENT_API}/cancel/${id}`, {
    method: "PUT"
  });

  const data = await res.json();
  alert(data.message);

  await loadAppointments();
  await loadAvailableSlots();
  await loadNotifications();
}

appointmentForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const selectedDoctor = doctorSelect.options[doctorSelect.selectedIndex];

  if (
    !timeSelect.value ||
    timeSelect.value === "No slot available" ||
    timeSelect.value === "Select available slot" ||
    timeSelect.value === "All slots booked"
  ) {
    alert("Please select valid available slot");
    return;
  }

  const appointmentData = {
    patientName: loggedUser.name,
    patientEmail: loggedUser.email,
    department: departmentSelect.value,
    doctor: doctorSelect.value,
    doctorEmail: selectedDoctor.getAttribute("data-email"),
    date: dateInput.value,
    time: timeSelect.value,
    priority: document.getElementById("priority").value,
    status: "Confirmed"
  };

  const res = await fetch(`${APPOINTMENT_API}/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(appointmentData)
  });

  const data = await res.json();
  alert(data.message);

  appointmentForm.reset();
  await loadDoctors();
  await loadAppointments();
  await loadNotifications();
});

loadProfile();
loadDoctors();
loadAppointments();
loadNotifications();