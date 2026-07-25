var contactModal = document.getElementById("contactModal");
var totalContacts = document.getElementById("totalContacts");
var totalFavContacts = document.getElementById("totalFavContacts");
var totalEmergencyContacts = document.getElementById("totalEmergencyContacts");
var totalContactsSpan = document.getElementById("totalContactsSpan");
var addContactBtn = document.getElementById("addContactBtn");
var searchInput = document.getElementById("searchInput");
var bigFavItem = document.getElementById("bigFavItem");
var bigEmergencyItem = document.getElementById("bigEmergencyItem");
var submitModalBtn = document.getElementById("submitModalBtn");
var closeModalBtn = document.getElementById("closeModalBtn");
var cancelModalBtn = document.getElementById("cancelModalBtn");
var contactCardContainer = document.getElementById("contactCardContainer");
var modalTitle = document.getElementById("modalTitle");
var contactForm = document.getElementById("contactForm");
var avatarPreview = document.getElementById("avatarPreview");
var avatarInput = document.getElementById("avatarInput");
var avatarPath = document.getElementById("avatarPath");
var contactName = document.getElementById("contactName");
var contactPhone = document.getElementById("contactPhone");
var contactEmail = document.getElementById("contactEmail");
var contactAddress = document.getElementById("contactAddress");
var contactGroup = document.getElementById("contactGroup");
var contactNotes = document.getElementById("contactNotes");
var contactFavorite = document.getElementById("contactFavorite");
var contactEmergency = document.getElementById("contactEmergency");
var nameError = document.getElementById("contactNameError");
var phoneError = document.getElementById("contactPhoneError");
var emailError = document.getElementById("contactEmailError");
var currentUpdateIndex = null;

var contactList = [];
var localS = localStorage.getItem("contacts");
if (localS) {
  contactList = JSON.parse(localS);
}
displayContact();


addContactBtn.addEventListener("click", function () {
  currentUpdateIndex = null;
  modalTitle.innerHTML = "Add New Contact";
  clearInputs();
  openModal();
});

cancelModalBtn.addEventListener("click", closeModal);
closeModalBtn.addEventListener("click", closeModal);

function openModal() {
  contactModal.classList.add("d-flex");
  contactModal.classList.remove("d-none");
}

function closeModal() {
  contactModal.classList.add("d-none");
  contactModal.classList.remove("d-flex");
  clearInputs();
}


avatarInput.addEventListener("change", function () {
  var file = avatarInput.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function (e) {
    avatarPath.value = e.target.result; // store as base64 data url
    avatarPreview.innerHTML = `<img src="${e.target.result}" alt="avatar preview">`;
  };
  reader.readAsDataURL(file);
});


function validateName() {
  var value = contactName.value.trim();
  if (value === "") {
    clearFieldState(contactName, nameError);
    return false;
  }
  var regex = /^[A-Za-z\u0600-\u06FF ]{2,50}$/;
  var isValid = regex.test(value);
  toggleError(contactName, nameError, isValid);
  return isValid;
}

function sanitizePhone(raw) {
  var value = raw.trim();

  value = value.replace(/[\s\-()]/g, "");

  if (value.startsWith("+20")) {
    value = "0" + value.slice(3);
  } else if (value.startsWith("0020")) {
    value = "0" + value.slice(4);
  } else if (value.startsWith("20") && value.length === 12) {
    value = "0" + value.slice(2);
  }
  return value;
}

function validatePhone() {
  var value = contactPhone.value.trim();
  if (value === "") {
    clearFieldState(contactPhone, phoneError);
    return false;
  }
  var cleaned = sanitizePhone(value);
  var regex = /^01[0125][0-9]{8}$/;
  var isValid = regex.test(cleaned);
  toggleError(contactPhone, phoneError, isValid);
  return isValid;
}

function validateEmail() {
  var value = contactEmail.value.trim();
  if (value === "") {

    clearFieldState(contactEmail, emailError);
    return true;
  }
  var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var isValid = regex.test(value);
  toggleError(contactEmail, emailError, isValid);
  return isValid;
}

function clearFieldState(input, errorBox) {
  input.classList.remove("is-invalid", "is-valid");
  errorBox.classList.add("d-none");
}

function toggleError(input, errorBox, isValid) {
  if (isValid) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    errorBox.classList.add("d-none");
  } else {
    input.classList.remove("is-valid");
    input.classList.add("is-invalid");
    errorBox.classList.remove("d-none");
  }
}


contactName.addEventListener("input", validateName);
contactPhone.addEventListener("input", validatePhone);
contactEmail.addEventListener("input", validateEmail);


function buildContactObject() {
  return {
    userName: contactName.value.trim(),
    userEmail: contactEmail.value.trim(),
    userPhone: sanitizePhone(contactPhone.value.trim()),
    userAddress: contactAddress.value.trim(),
    userGroup: contactGroup.value,
    userNotes: contactNotes.value.trim(),
    userFav: contactFavorite.checked,
    userEmergency: contactEmergency.checked,
    userImage: avatarPath.value || "",
  };
}

submitModalBtn.addEventListener("click", function (e) {
  e.preventDefault();

  var nameOk = validateName();
  var phoneOk = validatePhone();
  var emailOk = validateEmail();
  if (!nameOk || !phoneOk || !emailOk) return;

  if (currentUpdateIndex === null) {
    contactList.push(buildContactObject());
    saveAndRefresh();
    closeModal();
    Swal.fire({
      title: "Added!",
      text: "Contact has been added successfully!",
      icon: "success",
      showConfirmButton: false,
      timer: 2000,
    });
  } else {
    contactList[currentUpdateIndex] = buildContactObject();
    saveAndRefresh();
    closeModal();
    Swal.fire({
      title: "Updated!",
      text: "Contact has been updated successfully!",
      icon: "success",
      showConfirmButton: false,
      timer: 2000,
    });
  }
});

function saveAndRefresh() {
  localStorage.setItem("contacts", JSON.stringify(contactList));
  displayContact();
}

function clearInputs() {
  contactForm.reset();
  contactName.classList.remove("is-invalid");
  contactPhone.classList.remove("is-invalid");
  contactEmail.classList.remove("is-invalid");
  nameError.classList.add("d-none");
  phoneError.classList.add("d-none");
  emailError.classList.add("d-none");
  avatarPath.value = "";
  avatarPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
  currentUpdateIndex = null;
}


function prepareDateForUpdate(index) {
  currentUpdateIndex = index;
  var contact = contactList[index];

  modalTitle.innerHTML = "Edit Contact";
  contactName.value = contact.userName;
  contactEmail.value = contact.userEmail;
  contactAddress.value = contact.userAddress;
  contactGroup.value = contact.userGroup;
  contactNotes.value = contact.userNotes;
  contactPhone.value = contact.userPhone;
  contactFavorite.checked = contact.userFav;
  contactEmergency.checked = contact.userEmergency;
  avatarPath.value = contact.userImage || "";

  if (contact.userImage) {
    avatarPreview.innerHTML = `<img src="${contact.userImage}" alt="avatar preview">`;
  } else {
    avatarPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
  }

  openModal();
}


function deleteContact(index) {
  var swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: "btn btn-danger fs-6 me-3",
      cancelButton: "btn btn-secondary fs-6",
    },
    buttonsStyling: false,
  });

  swalWithBootstrapButtons
    .fire({
      title: "Delete Contact?",
      text: `Are you sure you want to delete ${contactList[index].userName}? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, cancel!",
      reverseButtons: false,
    })
    .then((result) => {
      if (result.isConfirmed) {
        contactList.splice(index, 1);
        saveAndRefresh();
        swalWithBootstrapButtons.fire({
          title: "Deleted!",
          text: "Contact has been deleted.",
          icon: "success",
          showConfirmButton: false,
          timer: 1500,
        });
      }
    });
}


function toggleFavorite(index) {
  contactList[index].userFav = !contactList[index].userFav;
  saveAndRefresh();
}

function toggleEmergency(index) {
  contactList[index].userEmergency = !contactList[index].userEmergency;
  saveAndRefresh();
}


function getAvatarColors() {
  return [
    "#1f6eff",
    "#7f22fe",
    "#009966",
    "#f60e40",
    "#ffa000",
    "#0ea5e9",
    "#6333f9",
    "#d946ef",
  ];
}

function getColorByName(name) {
  var colors = getAvatarColors();
  var index = name.length % colors.length;
  return colors[index];
}

function getInitials(name) {
  return name
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");
}

function renderMainAvatar(contact) {
  if (contact.userImage) {
    return `<img src="${contact.userImage}" alt="${contact.userName}">`;
  }
  var initials = contact.userName ? getInitials(contact.userName) : "";
  return initials;
}

function getAvatarBg(contact) {
  return contact.userImage
    ? "transparent"
    : getColorByName(contact.userName || "x");
}


function displayContact(filteredList) {
  var list = filteredList || contactList;
  var cartona = "";

  if (list.length === 0) {
    cartona = `
      <div class="col-12 text-center py-5" id="emptyStateContacts">
        <p class="text-secondary fw-bold mb-1">No contacts found</p>
        <p class="text-secondary small">Click "Add Contact" to get started</p>
      </div>
    `;
  }

  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var realIndex = contactList.indexOf(c);

    cartona += `
      <div class="col">
        <div class="item border border-2 border-muted bg-white rounded-3">
          <div class="p-3">
            <div class="gap-3 d-flex align-items-center">
              <div class="icon-name fs-6 fw-bold rounded-3 d-flex align-items-center justify-content-center text-white position-relative"
                   style="background-color:${getAvatarBg(c)};">
                ${renderMainAvatar(c)}
                ${
                  c.userFav
                    ? `<div class="fav-icon position-absolute rounded-circle"><i class="fa-solid fa-star text-white"></i></div>`
                    : ""
                }
                ${
                  c.userEmergency
                    ? `<div class="ema-icon position-absolute rounded-circle"><i class="fa-solid fa-heart-pulse text-white"></i></div>`
                    : ""
                }
              </div>
              <div class="d-flex gap-2 flex-column">
                <span class="fs-6 fw-bold">${c.userName}</span>
                <span class="text-secondary">
                  <span class="pho-icon"><i class="fa-solid fa-phone"></i></span>${c.userPhone}
                </span>
              </div>
            </div>

            ${
              c.userEmail
                ? `<div class="d-flex gap-3 mt-3">
                     <span class="emi-icon"><i class="fa-solid fa-envelope"></i></span>
                     <p class="mb-0">${c.userEmail}</p>
                   </div>`
                : ""
            }

            ${
              c.userAddress
                ? `<div class="d-flex gap-3 mt-2">
                     <span class="gps-icon"><i class="fa-solid fa-location-dot"></i></span>
                     <p class="mb-0">${c.userAddress}</p>
                   </div>`
                : ""
            }

            ${
              c.userGroup || c.userEmergency
                ? `<div class="d-flex gap-3 mt-3">
                     ${c.userGroup ? `<span class="group">${c.userGroup}</span>` : ""}
                     ${
                       c.userEmergency
                         ? `<span class="emergency d-flex align-items-center justify-content-center gap-2">
                              <i class="fa-solid fa-heart-pulse"></i><span>Emergency</span>
                            </span>`
                         : ""
                     }
                   </div>`
                : ""
            }
          </div>

          <div class="border-top border-1">
            <div class="p-3 d-flex align-items-center justify-content-between">
              <div class="d-flex gap-3">
                <a href="tel:${c.userPhone}" class="vib icons-1"><i class="fa-solid fa-phone"></i></a>
                <a href="mailto:${c.userEmail}" class="vib icons-2"><i class="fa-solid fa-envelope"></i></a>
              </div>
              <div class="d-flex gap-3 text-secondary">
                <span class="vib icons-3" onclick="toggleFavorite(${realIndex})">
                  <i class="fa-${c.userFav ? "solid text-warning" : "regular"} fa-star"></i>
                </span>
                <span class="vib icons-4" onclick="toggleEmergency(${realIndex})">
                  <i class="fa-${c.userEmergency ? "solid text-danger" : "regular"} fa-heart"></i>
                </span>
                <span class="vib icons-5" onclick="prepareDateForUpdate(${realIndex})">
                  <i class="fa-solid fa-pen"></i>
                </span>
                <span class="vib icons-6" onclick="deleteContact(${realIndex})">
                  <i class="fa-solid fa-trash"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  contactCardContainer.innerHTML = cartona;
  updateContactCount();
  updateFavSidebar();
  updateEmergencySidebar();
}


function updateContactCount() {
  totalContacts.innerHTML = contactList.length;
  totalContactsSpan.innerHTML = contactList.length;
}


function updateFavSidebar() {
  var favContacts = contactList.filter((c) => c.userFav);
  totalFavContacts.innerHTML = favContacts.length;

  if (favContacts.length === 0) {
    bigFavItem.innerHTML = `<div class="empty-state text-center text-secondary py-3">No favorites yet</div>`;
    return;
  }

  var html = "";
  favContacts.forEach(function (c) {
    html += `
      <div class="d-flex align-items-center justify-content-between mb-3 p-2 border brder-1 carding border-muted rounded-3">
        <div class="d-flex align-items-center gap-3">
          <div class="side-avatar rounded-3 d-flex align-items-center justify-content-center text-white fw-bold"
               style="background-color:${getAvatarBg(c)};">
            ${renderMainAvatar(c)}
          </div>
          <div class="d-flex flex-column">
            <span class="fw-bold side-name">${c.userName}</span>
            <span class="text-secondary side-sub">${c.userPhone}</span>
          </div>
        </div>
        <a href="tel:${c.userPhone}" class="side-call call rounded-3 d-flex align-items-center justify-content-center">
          <i class="fa-solid fa-phone"></i>
        </a>
      </div>
    `;
  });
  bigFavItem.innerHTML = html;
}


function updateEmergencySidebar() {
  var emergencyContacts = contactList.filter((c) => c.userEmergency);
  totalEmergencyContacts.innerHTML = emergencyContacts.length;

  if (emergencyContacts.length === 0) {
    bigEmergencyItem.innerHTML = `<div class="empty-state text-center text-secondary py-3">No emergency contacts</div>`;
    return;
  }

  var html = "";
  emergencyContacts.forEach(function (c) {
    html += `
      <div class="d-flex align-items-center justify-content-between carding-2 border border-1 border-muted p-2 rounded-3 mb-3">
        <div class="d-flex align-items-center gap-3">
          <div class="side-avatar rounded-3 d-flex align-items-center justify-content-center text-white fw-bold"
               style="background-color:${getAvatarBg(c)};">
            ${renderMainAvatar(c)}
          </div>
          <div class="d-flex flex-column">
            <span class="fw-bold side-name">${c.userName}</span>
            <span class="text-secondary side-sub">${c.userPhone}</span>
          </div>
        </div>
        <a href="tel:${c.userPhone}" class="side-call rounded-3 uncall d-flex align-items-center justify-content-center">
          <i class="fa-solid fa-phone"></i>
        </a>
      </div>
    `;
  });
  bigEmergencyItem.innerHTML = html;
}


searchInput.addEventListener("input", function () {
  var query = searchInput.value.trim().toLowerCase();
  if (query === "") {
    displayContact();
    return;
  }
  var filtered = contactList.filter(function (c) {
    return (
      c.userName.toLowerCase().includes(query) ||
      c.userPhone.toLowerCase().includes(query) ||
      (c.userEmail && c.userEmail.toLowerCase().includes(query))
    );
  });
  displayContact(filtered);
});
