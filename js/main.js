const fullNameInput = document.getElementById("fullName");
const phoneInput = document.getElementById("phoneNumber");
const emailInput = document.getElementById("emailAddress");
const addressInput = document.getElementById("address");
const groupInput = document.getElementById("group");
const notesInput = document.getElementById("notes");
const favoriteCheck = document.getElementById("isFavorite");
const emergencyCheck = document.getElementById("isEmergency");
const contactForm = document.getElementById("contactForm");
const saveBtn = document.getElementById("saveContactBtn");
const modalEl = document.getElementById("addContactModal");

const rowData = document.getElementById("rowData");
const favoritesList = document.getElementById("favoritesList");
const emergencyList = document.getElementById("emergencyList");
const totalContacts = document.getElementById("totalContacts");
const favoritesCount = document.getElementById("favoritesCount");
const emergencyCount = document.getElementById("emergencyCount");
const contactsCount = document.getElementById("contactsCount");
const updateBtn = document.getElementById("updateContactBtn");
const modalTitle = document.getElementById("addContactModalLabel");
const searchInput = document.getElementById("searchInput");

let editingId = null;

const inputs = [fullNameInput, phoneInput, emailInput];

const rules = {
  fullName: {
    regex: /^[A-Za-z\u0600-\u06FF ]{2,50}$/,
    message: "Name should contain only letters and spaces (2-50 characters)",
    required: true,
  },
  phoneNumber: {
    regex: /^01[0125][0-9]{8}$/,
    message: "Please enter a valid Egyptian phone number",
    required: true,
  },
  emailAddress: {
    regex: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    message: "Please enter a valid email address",
    required: false,
  },
};

const colors = [
  "linear-gradient(135deg, #3b82f6, #6366f1)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #ec4899, #d946ef)",
  "linear-gradient(135deg, #10b981, #14b8a6)",
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #f59e0b, #f97316)",
];

let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 1500,
});

function validateField(input) {
  const { regex, message, required } = rules[input.id];
  const value = input.value.trim();

  const isValid = value === "" ? !required : regex.test(value);

  input.classList.toggle("has-error", !isValid);
  input.nextElementSibling.textContent = isValid ? "" : message;
  return isValid;
}

function validateForm() {
  return inputs.map(validateField).every(Boolean);
}

function clearValidation() {
  inputs.forEach((input) => {
    input.classList.remove("has-error");
    input.nextElementSibling.textContent = "";
  });
}

function escapeHTML(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function contactCard(c) {
  const groupName = c.group.charAt(0).toUpperCase() + c.group.slice(1);

  return `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar ${c.favorite ? "favorite" : ""} ${c.emergency ? "emergency" : ""}" style="background: ${c.color}">
            ${getInitials(c.name)}
          </div>
          <div class="contact-info">
            <h4>${escapeHTML(c.name)}</h4>
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${escapeHTML(c.phone)}</span>
            </div>
          </div>
        </div>
        ${
          c.email || c.address
            ? `<div class="contact-details">
                ${c.email ? `<div class="contact-detail email"><i class="fas fa-envelope"></i><span>${escapeHTML(c.email)}</span></div>` : ""}
                ${c.address ? `<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${escapeHTML(c.address)}</span></div>` : ""}
              </div>`
            : ""
        }
        ${
          c.group || c.emergency
            ? `<div class="contact-tags">
                ${c.group ? `<span class="tag ${c.group}">${groupName}</span>` : ""}
                ${c.emergency ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>` : ""}
              </div>`
            : ""
        }
        <div class="contact-actions">
          <div class="actions-group">
          <a href="tel:${escapeHTML(c.phone)}" class="contact-action call" title="Call">
          <i class="fas fa-phone"></i>
        </a>
        ${
        c.email
        ? `<a href="mailto:${escapeHTML(c.email)}" class="contact-action email" title="Email"><i class="fas fa-envelope"></i></a>`
        : ""
        }
        </div>
          <div class="actions-group">
            <button class="contact-action favorite ${c.favorite ? "active" : ""}" data-action="favorite" data-id="${c.id}" title="Favorite">
              <i class="${c.favorite ? "fas" : "far"} fa-star"></i>
            </button>
            <button class="contact-action emergency ${c.emergency ? "active" : ""}" data-action="emergency" data-id="${c.id}" title="Emergency">
              <i class="${c.emergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button class="contact-action" data-action="edit" data-id="${c.id}" title="Edit">
            <i class="fas fa-edit"></i>
            </button>
            <button class="contact-action delete" data-action="delete" data-id="${c.id}" title="Delete">
           <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function sidebarCard(c, btnClass) {
  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar" style="background: ${c.color}">
        ${getInitials(c.name)}
      </div>
      <div class="sidebar-contact-info">
        <h5>${escapeHTML(c.name)}</h5>
        <p>${escapeHTML(c.phone)}</p>
      </div>
      <a href="tel:${escapeHTML(c.phone)}" class="sidebar-call-btn ${btnClass}" title="Call">
      <i class="fas fa-phone"></i>
      </a>
    </div>
  `;
}

function renderContacts() {
  const term = searchInput.value.trim().toLowerCase();

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.email.toLowerCase().includes(term)
  );

  rowData.innerHTML = filtered.length
    ? filtered.map(contactCard).join("")
    : `<p class="alert alert-danger text-center">No contacts found</p>`;
}

function render() {
  const favorites = contacts.filter((c) => c.favorite);
  const emergencies = contacts.filter((c) => c.emergency);

  renderContacts();

  favoritesList.innerHTML = favorites.length
    ? favorites.map((c) => sidebarCard(c, "favorites-call")).join("")
    : `<p class="empty-state">No favorites yet</p>`;

  emergencyList.innerHTML = emergencies.length
    ? emergencies.map((c) => sidebarCard(c, "emergency-call")).join("")
    : `<p class="empty-state">No emergency contacts</p>`;

  totalContacts.textContent = contacts.length;
  contactsCount.textContent = contacts.length;
  favoritesCount.textContent = favorites.length;
  emergencyCount.textContent = emergencies.length;
}

function saveToStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function addContact() {
  const contact = {
    id: Date.now(),
    name: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    favorite: favoriteCheck.checked,
    emergency: emergencyCheck.checked,
    color: colors[Math.floor(Math.random() * colors.length)],
  };

  contacts.push(contact);
  saveToStorage();
  render();
}

function toggleStatus(id, key) {
  const contact = contacts.find((c) => c.id === id);
  contact[key] = !contact[key];
  saveToStorage();
  render();

  const label = key === "favorite" ? "favorites" : "emergency";
  Toast.fire({
    icon: "success",
    title: `${contact[key] ? "Added to" : "Removed from"} ${label}`,
  });
}

function deleteContact(id) {
  const contact = contacts.find((c) => c.id === id);

  Swal.fire({
    title: "Are you sure?",
    text: `${contact.name} will be deleted`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#718096",
    confirmButtonText: "Yes, delete it",
  }).then((result) => {
    if (!result.isConfirmed) return;

    contacts = contacts.filter((c) => c.id !== id);
    saveToStorage();
    render();

    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: "Contact has been deleted",
      timer: 1500,
      showConfirmButton: false,
    });
  });
}


function setModalMode(isEdit) {
  modalTitle.textContent = isEdit ? "Edit Contact" : "Add New Contact";
  saveBtn.classList.toggle("d-none", isEdit);
  updateBtn.classList.toggle("d-none", !isEdit);
}

function openEditModal(id) {
  const contact = contacts.find((c) => c.id === id);
  editingId = id;

  fullNameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  notesInput.value = contact.notes;
  favoriteCheck.checked = contact.favorite;
  emergencyCheck.checked = contact.emergency;

  setModalMode(true);
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function updateContact() {
  const contact = contacts.find((c) => c.id === editingId);

  contact.name = fullNameInput.value.trim();
  contact.phone = phoneInput.value.trim();
  contact.email = emailInput.value.trim();
  contact.address = addressInput.value.trim();
  contact.group = groupInput.value;
  contact.notes = notesInput.value.trim();
  contact.favorite = favoriteCheck.checked;
  contact.emergency = emergencyCheck.checked;

  saveToStorage();
  render();
}

inputs.forEach((input) => {
  input.addEventListener("input", () => validateField(input));
});

saveBtn.addEventListener("click", () => {
  if (!validateForm()) return;

  addContact();
  bootstrap.Modal.getOrCreateInstance(modalEl).hide();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact has been added successfully",
    timer: 1500,
    showConfirmButton: false,
  });
});


updateBtn.addEventListener("click", () => {
  if (!validateForm()) return;

  updateContact();
  bootstrap.Modal.getOrCreateInstance(modalEl).hide();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact has been updated successfully",
    timer: 1500,
    showConfirmButton: false,
  });
});

modalEl.addEventListener("hidden.bs.modal", () => {
  contactForm.reset();
  clearValidation();
  editingId = null;
  setModalMode(false);
});

rowData.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const { action, id } = btn.dataset;
  const contactId = Number(id);

  if (action === "favorite" || action === "emergency") {
    toggleStatus(contactId, action);
  } else if (action === "delete") {
    deleteContact(contactId);
  } else if (action === "edit") {
    openEditModal(contactId);
  }
});

searchInput.addEventListener("input", renderContacts);

render();