const APPOINTMENT_API = "http://127.0.0.1:5000/api/appointments";
const DOCTOR_API = "http://127.0.0.1:5000/api/doctors";

const adminAppointmentList = document.getElementById("adminAppointmentList");
const totalAppointments = document.getElementById("totalAppointments");
const confirmedAppointments = document.getElementById("confirmedAppointments");
const pendingAppointments = document.getElementById("pendingAppointments");
const emergencyAppointments = document.getElementById("emergencyAppointments");

const reportTotal = document.getElementById("reportTotal");
const reportConfirmed = document.getElementById("reportConfirmed");
const reportEmergency = document.getElementById("reportEmergency");

const doctorForm = document.getElementById("doctorForm");
const doctorList = document.getElementById("doctorList");

const appointmentSearch = document.getElementById("appointmentSearch");
const statusFilter = document.getElementById("statusFilter");

let allAppointments = [];

function isActiveWaiting(a) {
  return a.status === "Confirmed" || a.status === "Pending" || a.status === "Waiting";
}

async function updateAppointmentStatus(id, status) {
  const res = await fetch(`${APPOINTMENT_API}/status/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });

  const data = await res.json();
  alert(data.message);
  loadAdminAppointments();
}

async function deleteDoctor(id) {
  const ok = confirm("Are you sure you want to delete this doctor?");
  if (!ok) return;

  const res = await fetch(`${DOCTOR_API}/${id}`, {
    method: "DELETE"
  });

  const data = await res.json();
  alert(data.message);
  loadDoctors();
}

function renderAppointments(appointments) {
  adminAppointmentList.innerHTML = "";

  if (appointments.length === 0) {
    adminAppointmentList.innerHTML = "<p>No matching appointments found.</p>";
    return;
  }

  appointments.sort((a, b) => {
    if (a.priority === "Emergency" && b.priority !== "Emergency") return -1;
    if (a.priority !== "Emergency" && b.priority === "Emergency") return 1;
    return 0;
  });

  appointments.forEach((item) => {
    const div = document.createElement("div");
    div.className = "appointment";

    const actionButtons =
      item.status !== "Completed" && item.status !== "Cancelled"
        ? `
          <button onclick="updateAppointmentStatus('${item._id}', 'Completed')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#15803d;color:white;cursor:pointer;">Complete</button>
          <button onclick="updateAppointmentStatus('${item._id}', 'Cancelled')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#dc2626;color:white;cursor:pointer;">Cancel</button>
        `
        : "";

    div.innerHTML = `
      <div>
        <h3>${item.patientName}</h3>
        <p>${item.doctor} • ${item.department}</p>
        <small>${item.date} | ${item.time} | ${item.priority} | Status: ${item.status}</small>
        <br>${actionButtons}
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

    adminAppointmentList.appendChild(div);
  });
}

function applyFilters() {
  const searchText = appointmentSearch ? appointmentSearch.value.toLowerCase() : "";
  const filterValue = statusFilter ? statusFilter.value : "All";

  let filtered = allAppointments.filter((item) => {
    const textMatch =
      item.patientName?.toLowerCase().includes(searchText) ||
      item.doctor?.toLowerCase().includes(searchText) ||
      item.department?.toLowerCase().includes(searchText);

    const statusMatch =
      filterValue === "All" ||
      item.status === filterValue ||
      item.priority === filterValue;

    return textMatch && statusMatch;
  });

  renderAppointments(filtered);
}

async function loadAdminAppointments() {
  try {
    const res = await fetch(APPOINTMENT_API);
    const appointments = await res.json();

    allAppointments = appointments;

    const activeWaiting = appointments.filter(isActiveWaiting).length;
    const confirmed = appointments.filter(a => a.status === "Confirmed").length;
    const emergency = appointments.filter(a => a.priority === "Emergency" && a.status !== "Cancelled").length;

    totalAppointments.innerText = appointments.length;
    confirmedAppointments.innerText = confirmed;
    pendingAppointments.innerText = activeWaiting;
    emergencyAppointments.innerText = emergency;

    if (reportTotal) reportTotal.innerText = appointments.length + " bookings recorded";
    if (reportConfirmed) reportConfirmed.innerText = confirmed + " confirmed slots";
    if (reportEmergency) reportEmergency.innerText = emergency + " priority cases";

    applyFilters();

  } catch (error) {
    adminAppointmentList.innerHTML = "<p>Failed to load appointments.</p>";
    console.log(error);
  }
}

async function loadDoctors() {
  try {
    const res = await fetch(DOCTOR_API);
    const doctors = await res.json();

    doctorList.innerHTML = "<h3 style='margin:20px 0 12px;color:#0a367a;'>Added Doctors</h3>";

    if (doctors.length === 0) {
      doctorList.innerHTML += "<p>No doctors added yet.</p>";
      return;
    }

    doctors.forEach((doc) => {
      const div = document.createElement("div");
      div.className = "appointment";

      div.innerHTML = `
        <div>
          <h3>${doc.name}</h3>
          <p>${doc.department} • ${doc.email}</p>
          <small>Available: ${doc.availableTime}</small>
          <br>
          <button onclick="deleteDoctor('${doc._id}')" style="margin-top:8px;padding:7px 12px;border:none;border-radius:8px;background:#dc2626;color:white;cursor:pointer;">Delete Doctor</button>
        </div>
        <span class="confirmed">Active</span>
      `;

      doctorList.appendChild(div);
    });

  } catch (error) {
    doctorList.innerHTML = "<p>Failed to load doctors.</p>";
    console.log(error);
  }
}

if (doctorForm) {
  doctorForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const doctorData = {
      name: document.getElementById("doctorNameInput").value,
      department: document.getElementById("doctorDepartment").value,
      email: document.getElementById("doctorEmail").value,
      availableTime: document.getElementById("doctorTime").value
    };

    const res = await fetch(`${DOCTOR_API}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doctorData)
    });

    const data = await res.json();
    alert(data.message || data.error);

    if (data.message === "Doctor added successfully") {
      doctorForm.reset();
      loadDoctors();
    }
  });
}

if (appointmentSearch) {
  appointmentSearch.addEventListener("input", applyFilters);
}

if (statusFilter) {
  statusFilter.addEventListener("change", applyFilters);
}

loadAdminAppointments();
loadDoctors();