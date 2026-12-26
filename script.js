
/* ==========================================
   MARITIME LOGISTICS MANAGEMENT SYSTEM
   Main JavaScript
   ========================================== */

const SESSION_KEY = "mlmsSession";
const CARGO_KEY = "mlmsCargo";
const USERS_KEY = "mlmsUsers";
const SHIPMENTS_KEY = "mlmsShipments";

/* ---------- STORAGE HELPERS ---------- */

function getData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
        return null;
    }
}

/* ---------- INITIAL DEMO DATA ---------- */

function initializeData() {
    if (!localStorage.getItem(CARGO_KEY)) {
        saveData(CARGO_KEY, [
            {
                id: "CG-201",
                name: "Palm Oil Containers",
                weight: "18500",
                origin: "Port Klang",
                dest: "Port of Rotterdam"
            },
            {
                id: "CG-202",
                name: "Automotive Spare Parts",
                weight: "9200",
                origin: "Penang Port",
                dest: "Port of Tokyo"
            },
            {
                id: "CG-203",
                name: "Textiles & Garments",
                weight: "6400",
                origin: "Johor Port",
                dest: "Port of Singapore"
            }
        ]);
    }

    if (!localStorage.getItem(SHIPMENTS_KEY)) {
        saveData(SHIPMENTS_KEY, [
            {
                id: "MLMS-1001",
                vessel: "MV Terengganu Star",
                origin: "Port Klang",
                dest: "Port of Singapore",
                status: "In Transit",
                eta: "05 Dec 2026"
            },
            {
                id: "MLMS-1002",
                vessel: "MV Ocean Pioneer",
                origin: "Penang Port",
                dest: "Port of Rotterdam",
                status: "Arrived at Port",
                eta: "29 Nov 2026"
            },
            {
                id: "MLMS-1003",
                vessel: "MV Eastern Horizon",
                origin: "Johor Port",
                dest: "Port of Tokyo",
                status: "Delivered",
                eta: "25 Nov 2026"
            }
        ]);
    }

    if (!localStorage.getItem(USERS_KEY)) {
        saveData(USERS_KEY, [
            {
                id: "USR-01",
                name: "Prithika Gunalan",
                role: "Admin",
                dept: "Port Systems Control"
            },
            {
                id: "USR-02",
                name: "Durgeswary Mahendra Moorthi",
                role: "Staff",
                dept: "Maritime Scheduling"
            },
            {
                id: "USR-03",
                name: "Keshvintharan Bala Naidu",
                role: "Staff",
                dept: "Cargo Operations"
            }
        ]);
    }
}

/* ---------- SAFE TABLE HELPERS ---------- */

function addCell(row, value) {
    const cell = row.insertCell();
    cell.textContent = value;
    return cell;
}

function addButton(cell, label, className, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.className = className;
    button.addEventListener("click", callback);
    cell.appendChild(button);
}

/* ---------- LOGIN ---------- */

function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    const message = document.getElementById("loginMessage");

    const accounts = {
        admin: {
            password: "Admin123!",
            role: "Admin"
        },
        staff: {
            password: "Staff123!",
            role: "Staff"
        },
        client: {
            password: "Client123!",
            role: "Client"
        }
    };

    const account = accounts[username.toLowerCase()];

    if (!account ||
        account.password !== password ||
        account.role !== role) {

        message.textContent =
            "Invalid username, password or user role.";

        message.classList.remove("hidden");
        return;
    }

    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
        username: username,
        role: role
    }));

    message.textContent = "Login successful! Redirecting...";
    message.classList.remove("hidden");

    setTimeout(() => {
        if (role === "Admin") {
            window.location.href = "admin.html";
        } else if (role === "Staff") {
            window.location.href = "cargo.html";
        } else {
            window.location.href = "tracking.html";
        }
    }, 700);
}

/* ---------- LOGOUT ---------- */

function logout() {
    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
}

/* ---------- SESSION AND ROLE CONTROL ---------- */

function checkAccess() {
    const page = window.location.pathname.split("/").pop() || "index.html";
    const session = getSession();

    if (page === "login.html") {
        if (session) {
            if (session.role === "Admin") {
                window.location.replace("admin.html");
            } else if (session.role === "Staff") {
                window.location.replace("cargo.html");
            } else {
                window.location.replace("tracking.html");
            }
        }
        return;
    }

    const protectedPages = [
        "admin.html",
        "cargo.html",
        "schedule.html"
    ];

    if (protectedPages.includes(page) && !session) {
        window.location.replace("login.html");
        return;
    }

    if (page === "admin.html" && session?.role !== "Admin") {
        alert("Access denied. Administrator access is required.");
        window.location.replace("tracking.html");
        return;
    }

    if (page === "cargo.html" && !["Admin", "Staff"].includes(session?.role)) {
        alert("Access denied.");
        window.location.replace("tracking.html");
        return;
    }

    if (session) {
        addLogoutButton(session);
    }
}

/* ---------- NAVIGATION LOGOUT BUTTON ---------- */

function addLogoutButton(session) {
    const navList = document.querySelector("nav ul");

    if (!navList || navList.querySelector(".nav-logout")) {
        return;
    }

    const loginItem = navList.querySelector(".nav-login");

    if (loginItem) {
        loginItem.remove();
    }

    const item = document.createElement("li");
    item.className = "nav-logout";

    const link = document.createElement("a");
    link.href = "#";
    link.textContent = "Logout";
    link.title = "Logout from your account";

    const roleText = document.createElement("span");
    roleText.textContent = " (" + session.role + ")";
    roleText.className = "nav-role";

    link.appendChild(roleText);

    link.addEventListener("click", function(event) {
        event.preventDefault();
        logout();
    });

    item.appendChild(link);
    navList.appendChild(item);

    if (session.role === "Client") {
        const adminLink = navList.querySelector('a[href="admin.html"]');
        const cargoLink = navList.querySelector('a[href="cargo.html"]');

        if (adminLink) adminLink.parentElement.remove();
        if (cargoLink) cargoLink.parentElement.remove();
    }

    if (session.role === "Staff") {
        const adminLink = navList.querySelector('a[href="admin.html"]');
        if (adminLink) adminLink.parentElement.remove();
    }
}

/* ---------- CARGO MANAGEMENT ---------- */

let editingCargoId = null;

function renderCargo() {
    const tbody = document.getElementById("cargoTableBody");
    if (!tbody) return;

    const cargos = getData(CARGO_KEY, []);
    tbody.replaceChildren();

    cargos.forEach(cargo => {
        const row = tbody.insertRow();

        addCell(row, cargo.id);
        addCell(row, cargo.name);
        addCell(row, cargo.weight);
        addCell(row, cargo.origin);
        addCell(row, cargo.dest);

        const actions = row.insertCell();

        addButton(actions, "View", "btn btn-secondary btn-small",
            () => viewCargo(cargo.id));

        addButton(actions, "Edit", "btn btn-small",
            () => editCargo(cargo.id));

        addButton(actions, "Delete", "btn btn-danger",
            () => deleteCargo(cargo.id));
    });
}

function saveCargo(event) {
    event.preventDefault();

    const id = document.getElementById("cargoId").value.trim();
    const name = document.getElementById("cargoName").value.trim();
    const weight = document.getElementById("cargoWeight").value;
    const origin = document.getElementById("originPort").value.trim();
    const dest = document.getElementById("destPort").value.trim();

    if (!id || !name || !origin || !dest ||
        !Number.isFinite(Number(weight)) || Number(weight) <= 0) {
        alert("Please enter valid cargo information.");
        return;
    }

    const cargos = getData(CARGO_KEY, []);

    const duplicate = cargos.some(cargo =>
        cargo.id.toLowerCase() === id.toLowerCase() &&
        cargo.id !== editingCargoId
    );

    if (duplicate) {
        alert("This Cargo ID already exists.");
        return;
    }

    const record = { id, name, weight, origin, dest };

    if (editingCargoId) {
        const index = cargos.findIndex(c => c.id === editingCargoId);

        if (index === -1) {
            alert("Cargo record not found.");
            editingCargoId = null;
            return;
        }

        cargos[index] = record;
    } else {
        cargos.push(record);
    }

    saveData(CARGO_KEY, cargos);

    editingCargoId = null;
    document.getElementById("cargoForm").reset();
    document.getElementById("cargoSubmitBtn").textContent = "Add Cargo";

    renderCargo();
}

function viewCargo(id) {
    const cargo = getData(CARGO_KEY, []).find(c => c.id === id);
    if (!cargo) return;

    document.getElementById("modalCargoId").textContent = cargo.id;
    document.getElementById("modalCargoName").textContent = cargo.name;
    document.getElementById("modalCargoWeight").textContent = cargo.weight;
    document.getElementById("modalOriginPort").textContent = cargo.origin;
    document.getElementById("modalDestPort").textContent = cargo.dest;

    document.getElementById("cargoModal").classList.remove("hidden");
}

function closeCargoModal() {
    document.getElementById("cargoModal")?.classList.add("hidden");
}

function editCargo(id) {
    const cargo = getData(CARGO_KEY, []).find(c => c.id === id);
    if (!cargo) return;

    editingCargoId = id;

    document.getElementById("cargoId").value = cargo.id;
    document.getElementById("cargoName").value = cargo.name;
    document.getElementById("cargoWeight").value = cargo.weight;
    document.getElementById("originPort").value = cargo.origin;
    document.getElementById("destPort").value = cargo.dest;

    document.getElementById("cargoSubmitBtn").textContent = "Update Cargo";

    document.getElementById("cargoForm").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteCargo(id) {
    if (!confirm("Are you sure you want to delete this cargo record?")) {
        return;
    }

    const cargos = getData(CARGO_KEY, []);
    saveData(CARGO_KEY, cargos.filter(c => c.id !== id));

    if (editingCargoId === id) {
        editingCargoId = null;
        document.getElementById("cargoForm")?.reset();
        const button = document.getElementById("cargoSubmitBtn");
        if (button) button.textContent = "Add Cargo";
    }

    renderCargo();
}

function deleteRow(button) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    button.closest("tr")?.remove();
}

function filterTable(inputId, tableBodyId) {
    const input = document.getElementById(inputId);
    const tbody = document.getElementById(tableBodyId);

    if (!input || !tbody) return;

    const query = input.value.toLowerCase();

    Array.from(tbody.rows).forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(query)
            ? ""
            : "none";
    });
}

/* ---------- SHIPMENT TRACKING ---------- */

function statusClass(status) {
    if (status === "Delivered") return "badge-delivered";
    if (status === "Arrived at Port") return "badge-arrived";
    return "badge-transit";
}

function renderShipmentResult(code, data) {
    const result = document.getElementById("trackingResult");
    result.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Tracking ID: " + code;
    result.appendChild(heading);

    const details = [
        ["Status: ", data.status],
        ["Assigned Vessel: ", data.vessel],
        ["Route: ", data.origin + " → " + data.dest],
        ["Estimated Delivery Date: ", data.eta]
    ];

    details.forEach(([label, value]) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = label;

        if (label === "Status: ") {
            const badge = document.createElement("span");
            badge.className = "badge " + statusClass(data.status);
            badge.textContent = value;
            p.append(strong, badge);
        } else {
            p.append(strong, document.createTextNode(value));
        }

        result.appendChild(p);
    });
}

function trackShipment(event) {
    event.preventDefault();

    const code = document.getElementById("trackingInput")
        .value.trim().toUpperCase();

    const result = document.getElementById("trackingResult");
    const shipment = getData(SHIPMENTS_KEY, [])
        .find(item => item.id.toUpperCase() === code);

    result.replaceChildren();
    result.classList.remove("hidden");

    if (!shipment) {
        const message = document.createElement("p");
        message.textContent = "No shipment found. Please check your tracking ID.";
        result.appendChild(message);
        return;
    }

    renderShipmentResult(code, shipment);
}

/* ---------- CONTACT FORM ---------- */

function submitInquiry(event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value;
    const response = document.getElementById("contactResponse");

    response.textContent =
        "Thank you, " + name +
        ". Your inquiry form demonstration has been completed. " +
        "No email has been sent.";

    response.classList.remove("hidden");
    document.getElementById("contactForm").reset();
}

/* ---------- ADMIN USER MANAGEMENT ---------- */

function renderUsers() {
    const tbody = document.getElementById("adminUserTableBody");
    if (!tbody) return;

    tbody.replaceChildren();

    getData(USERS_KEY, []).forEach(user => {
        const row = tbody.insertRow();

        addCell(row, user.id);
        addCell(row, user.name);
        addCell(row, user.role);
        addCell(row, user.dept);

        const actions = row.insertCell();

        addButton(actions, "Remove", "btn btn-danger",
            () => deleteAdminUser(user.id));
    });
}

function addAdminUser(event) {
    event.preventDefault();

    const id = document.getElementById("newUserId").value.trim();
    const name = document.getElementById("newUserName").value.trim();
    const role = document.getElementById("newUserRole").value;
    const dept = document.getElementById("newUserDept").value.trim();

    const users = getData(USERS_KEY, []);

    if (!id || !name || !dept) {
        alert("Please complete all user fields.");
        return;
    }

    if (users.some(user => user.id.toLowerCase() === id.toLowerCase())) {
        alert("This User ID already exists.");
        return;
    }

    users.push({ id, name, role, dept });

    saveData(USERS_KEY, users);
    document.getElementById("adminUserForm").reset();

    renderUsers();
    updateMetrics();
}

function deleteAdminUser(id) {
    if (!confirm("Remove this user?")) return;

    const users = getData(USERS_KEY, []);
    saveData(USERS_KEY, users.filter(user => user.id !== id));

    renderUsers();
    updateMetrics();
}

/* ---------- ADMIN SHIPMENT MANAGEMENT ---------- */

function renderAdminShipments() {
    const tbody = document.getElementById("adminShipmentTableBody");
    if (!tbody) return;

    tbody.replaceChildren();

    getData(SHIPMENTS_KEY, []).forEach(shipment => {
        const row = tbody.insertRow();

        addCell(row, shipment.id);
        addCell(row, shipment.vessel);
        addCell(row, shipment.dest);

        const statusCell = row.insertCell();
        const badge = document.createElement("span");
        badge.className = "badge " + statusClass(shipment.status);
        badge.textContent = shipment.status;
        statusCell.appendChild(badge);

        const actions = row.insertCell();

        addButton(actions, "Delete", "btn btn-danger",
            () => deleteAdminShipment(shipment.id));
    });
}

function addAdminShipment(event) {
    event.preventDefault();

    const id = document.getElementById("newTrackId").value.trim().toUpperCase();
    const vessel = document.getElementById("newShipVessel").value.trim();
    const dest = document.getElementById("newShipDest").value.trim();
    const status = document.getElementById("newShipStatus").value;

    const shipments = getData(SHIPMENTS_KEY, []);

    if (!id || !vessel || !dest) {
        alert("Please complete all shipment fields.");
        return;
    }

    if (shipments.some(s => s.id.toUpperCase() === id)) {
        alert("This Tracking ID already exists.");
        return;
    }

    shipments.push({
        id,
        vessel,
        origin: "Not specified",
        dest,
        status,
        eta: "Not available"
    });

    saveData(SHIPMENTS_KEY, shipments);

    document.getElementById("adminShipmentForm").reset();

    renderAdminShipments();
    updateMetrics();

    alert("Shipment added successfully. It is now available for tracking.");
}

function deleteAdminShipment(id) {
    if (!confirm("Delete this shipment?")) return;

    const shipments = getData(SHIPMENTS_KEY, []);
    saveData(SHIPMENTS_KEY, shipments.filter(s => s.id !== id));

    renderAdminShipments();
    updateMetrics();
}

/* ---------- DASHBOARD METRICS ---------- */

function updateMetrics() {
    const metrics = document.querySelectorAll(".metric-card span");

    if (metrics.length >= 4) {
        metrics[0].textContent = getData(CARGO_KEY, []).length;
        metrics[1].textContent = "24";
        metrics[2].textContent = getData(SHIPMENTS_KEY, []).length;
        metrics[3].textContent = getData(USERS_KEY, []).length;
    }
}

/* ---------- PAGE INITIALIZATION ---------- */

document.addEventListener("DOMContentLoaded", function() {
    initializeData();
    checkAccess();

    if (document.getElementById("cargoTableBody")) {
        renderCargo();
    }

    if (document.getElementById("adminUserTableBody")) {
        renderUsers();
    }

    if (document.getElementById("adminShipmentTableBody")) {
        renderAdminShipments();
    }

    updateMetrics();
});

    renderAdminTables();
});

