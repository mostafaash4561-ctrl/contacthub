/* ==========================================================
   ContactHub - index.js
   1. Setup   2. Storage   3. Helpers   4. Templates
   5. Render  6. Validation   7. Modal & form   8. Events
   ========================================================== */
(() => {
  "use strict";

  /* ---------- 1. Setup ---------- */
  const $ = (id) => document.getElementById(id);

  const STORAGE_KEY = "contacts";
  const AVATAR_COLORS = [
    "#1f6eff",
    "#7f22fe",
    "#009966",
    "#f60e40",
    "#ffa000",
    "#0ea5e9",
    "#6333f9",
    "#d946ef",
  ];

  const ui = {
    modal: $("contactModal"),
    modalTitle: $("modalTitle"),
    form: $("contactForm"),
    cards: $("contactCardContainer"),
    favList: $("bigFavItem"),
    emgList: $("bigEmergencyItem"),
    search: $("searchInput"),
    avatarPreview: $("avatarPreview"),
    avatarInput: $("avatarInput"),
    counters: {
      total: [$("totalContacts"), $("totalContactsSpan")],
      fav: $("totalFavContacts"),
      emg: $("totalEmergencyContacts"),
    },
  };

  const fields = {
    name: $("contactName"),
    phone: $("contactPhone"),
    email: $("contactEmail"),
    address: $("contactAddress"),
    group: $("contactGroup"),
    notes: $("contactNotes"),
    fav: $("contactFavorite"),
    emg: $("contactEmergency"),
  };

  let contacts = loadContacts();
  let editingId = null;
  let avatarData = "";

  /* ---------- 2. Storage ---------- */
  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function loadContacts() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      // Older saves had no id: give each contact one so we never rely on array positions.
      return saved.map((c) => ({ ...c, id: c.id || uid() }));
    } catch {
      return [];
    }
  }

  function commit() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    render();
  }

  /* ---------- 3. Helpers ---------- */
  const ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

  const initials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0].toUpperCase())
      .slice(0, 2)
      .join("");

  const colorFor = (name) => AVATAR_COLORS[name.length % AVATAR_COLORS.length];

  function sanitizePhone(raw) {
    let v = raw.replace(/[\s\-()]/g, "");
    if (v.startsWith("+20")) v = "0" + v.slice(3);
    else if (v.startsWith("0020")) v = "0" + v.slice(4);
    else if (v.startsWith("20") && v.length === 12) v = "0" + v.slice(2);
    return v;
  }

  const toast = (title, text) =>
    Swal.fire({
      title,
      text,
      icon: "success",
      showConfirmButton: false,
      timer: 1800,
    });

  /* ---------- 4. Templates ---------- */
  const avatarHTML = (c, extraClass = "", badges = "") => `
    <div class="avatar ${extraClass}" style="background:${c.userImage ? "transparent" : colorFor(c.userName)}">
      ${c.userImage ? `<img src="${esc(c.userImage)}" alt="${esc(c.userName)}">` : esc(initials(c.userName))}
      ${badges}
    </div>`;

  const badgesHTML = (c) =>
    (c.userFav
      ? `<span class="badge-dot badge-fav"><i class="fa-solid fa-star"></i></span>`
      : "") +
    (c.userEmergency
      ? `<span class="badge-dot badge-emg"><i class="fa-solid fa-heart-pulse"></i></span>`
      : "");

  const infoRow = (chip, icon, text) =>
    text
      ? `<div class="d-flex align-items-center gap-2 mt-2">
           <span class="chip ${chip}"><i class="fa-solid ${icon}"></i></span>
           <span class="text-break">${esc(text)}</span>
         </div>`
      : "";

  function actionButtons(c) {
    const toggle = (action, cls, on, solidTone, icon) =>
      `<button class="act ${cls}" data-action="${action}" data-id="${c.id}" title="${action}">
         <i class="fa-${on ? "solid " + solidTone : "regular"} ${icon}"></i></button>`;

    return `
      <div class="d-flex gap-2">
        <a href="tel:${esc(c.userPhone)}" class="act act-call" title="Call"><i class="fa-solid fa-phone"></i></a>
        ${c.userEmail ? `<a href="mailto:${esc(c.userEmail)}" class="act act-mail" title="Email"><i class="fa-solid fa-envelope"></i></a>` : ""}
      </div>
      <div class="d-flex gap-1">
        ${toggle("favorite", "act-fav", c.userFav, "text-warning", "fa-star")}
        ${toggle("emergency", "act-emg", c.userEmergency, "text-danger", "fa-heart")}
        <button class="act act-edit" data-action="edit" data-id="${c.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="act act-del" data-action="delete" data-id="${c.id}" title="Delete"><i class="fa-solid fa-trash"></i></button>
      </div>`;
  }

  const contactCardHTML = (c) => `
    <div class="col">
      <article class="contact-card">
        <div class="contact-card-body">
          <div class="d-flex align-items-center gap-3">
            ${avatarHTML(c, "", badgesHTML(c))}
            <div class="min-w-0">
              <div class="fw-bold text-break">${esc(c.userName)}</div>
              <div class="d-flex align-items-center gap-2 mt-1 text-secondary">
                <span class="chip chip-phone"><i class="fa-solid fa-phone"></i></span>${esc(c.userPhone)}
              </div>
            </div>
          </div>
          ${infoRow("chip-mail", "fa-envelope", c.userEmail)}
          ${infoRow("chip-pin", "fa-location-dot", c.userAddress)}
          ${
            c.userGroup || c.userEmergency
              ? `<div class="d-flex flex-wrap gap-2 mt-3">
                   ${c.userGroup ? `<span class="tag tag-group">${esc(c.userGroup)}</span>` : ""}
                   ${c.userEmergency ? `<span class="tag tag-emg"><i class="fa-solid fa-heart-pulse"></i>Emergency</span>` : ""}
                 </div>`
              : ""
          }
        </div>
        <div class="contact-card-foot">${actionButtons(c)}</div>
      </article>
    </div>`;

  // tone: "amber" (favorites) or "red" (emergency)
  const sideItemHTML = (c, tone) => `
    <div class="side-item side-item-${tone}">
      <div class="d-flex align-items-center gap-3 min-w-0">
        ${avatarHTML(c, "avatar-sm")}
        <div class="min-w-0">
          <div class="side-name text-truncate">${esc(c.userName)}</div>
          <div class="side-sub">${esc(c.userPhone)}</div>
        </div>
      </div>
      <a href="tel:${esc(c.userPhone)}" class="call-btn call-btn-${tone}" title="Call"><i class="fa-solid fa-phone"></i></a>
    </div>`;

  const emptyContactsHTML = (searching) => `
    <div class="col-12 text-center py-5">
      <div class="empty-box"><i class="fa-solid fa-address-book"></i></div>
      <p class="fw-semibold text-secondary mb-1">No contacts found</p>
      <p class="text-secondary small mb-0">${searching ? "Try a different search" : 'Click "Add Contact" to get started'}</p>
    </div>`;

  /* ---------- 5. Render ---------- */
  function visibleContacts() {
    const q = ui.search.value.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((c) =>
      [c.userName, c.userPhone, c.userEmail].some((v) =>
        (v || "").toLowerCase().includes(q),
      ),
    );
  }

  function renderSidePanel(container, list, tone, emptyLabel) {
    container.innerHTML = list.length
      ? list.map((c) => sideItemHTML(c, tone)).join("")
      : `<div class="empty-text">${emptyLabel}</div>`;
  }

  function render() {
    const list = visibleContacts();
    const favs = contacts.filter((c) => c.userFav);
    const emgs = contacts.filter((c) => c.userEmergency);

    ui.cards.innerHTML = list.length
      ? list.map(contactCardHTML).join("")
      : emptyContactsHTML(contacts.length > 0);

    renderSidePanel(ui.favList, favs, "amber", "No favorites yet");
    renderSidePanel(ui.emgList, emgs, "red", "No emergency contacts");

    ui.counters.total.forEach((el) => (el.textContent = contacts.length));
    ui.counters.fav.textContent = favs.length;
    ui.counters.emg.textContent = emgs.length;
  }

  /* ---------- 6. Validation ---------- */
  const rules = [
    {
      input: fields.name,
      required: true,
      test: (v) => /^[A-Za-z\u0600-\u06FF ]{2,50}$/.test(v),
    },
    {
      input: fields.phone,
      required: true,
      test: (v) => /^01[0125]\d{8}$/.test(sanitizePhone(v)),
    },
    {
      input: fields.email,
      required: false,
      test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    },
  ];

  function setState(input, state) {
    input.classList.toggle("is-valid", state === "valid");
    input.classList.toggle("is-invalid", state === "invalid");
  }

  // showEmptyError: on submit, an empty required field is flagged; while typing it is just reset.
  function validate({ input, required, test }, showEmptyError = false) {
    const value = input.value.trim();
    if (!value) {
      setState(input, required && showEmptyError ? "invalid" : "");
      return !required;
    }
    const ok = test(value);
    setState(input, ok ? "valid" : "invalid");
    return ok;
  }

  const validateAll = () => rules.map((r) => validate(r, true)).every(Boolean);

  /* ---------- 7. Modal & form ---------- */
  function setAvatarPreview(src) {
    avatarData = src || "";
    ui.avatarPreview.innerHTML = src
      ? `<img src="${esc(src)}" alt="avatar preview">`
      : `<i class="fa-solid fa-user"></i>`;
  }

  function openModal(title) {
    ui.modalTitle.textContent = title;
    ui.modal.classList.replace("d-none", "d-flex");
    fields.name.focus();
  }

  function closeModal() {
    ui.modal.classList.replace("d-flex", "d-none");
    ui.form.reset();
    rules.forEach((r) => setState(r.input, ""));
    setAvatarPreview("");
    editingId = null;
  }

  function readForm() {
    return {
      userName: fields.name.value.trim(),
      userPhone: sanitizePhone(fields.phone.value.trim()),
      userEmail: fields.email.value.trim(),
      userAddress: fields.address.value.trim(),
      userGroup: fields.group.value,
      userNotes: fields.notes.value.trim(),
      userFav: fields.fav.checked,
      userEmergency: fields.emg.checked,
      userImage: avatarData,
    };
  }

  function fillForm(c) {
    fields.name.value = c.userName;
    fields.phone.value = c.userPhone;
    fields.email.value = c.userEmail;
    fields.address.value = c.userAddress;
    fields.group.value = c.userGroup;
    fields.notes.value = c.userNotes;
    fields.fav.checked = c.userFav;
    fields.emg.checked = c.userEmergency;
    setAvatarPreview(c.userImage);
  }

  function saveContact() {
    if (!validateAll()) return;

    if (editingId) {
      contacts = contacts.map((c) =>
        c.id === editingId ? { ...readForm(), id: editingId } : c,
      );
      toast("Updated!", "Contact has been updated successfully!");
    } else {
      contacts.push({ ...readForm(), id: uid() });
      toast("Added!", "Contact has been added successfully!");
    }
    commit();
    closeModal();
  }

  function confirmDelete(contact) {
    Swal.mixin({
      customClass: {
        confirmButton: "btn btn-danger me-3",
        cancelButton: "btn btn-secondary",
      },
      buttonsStyling: false,
    })
      .fire({
        title: "Delete Contact?",
        text: `Are you sure you want to delete ${contact.userName}? This action cannot be undone.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "No, cancel!",
      })
      .then(({ isConfirmed }) => {
        if (!isConfirmed) return;
        contacts = contacts.filter((c) => c.id !== contact.id);
        commit();
        toast("Deleted!", "Contact has been deleted.");
      });
  }

  /* ---------- 8. Events ---------- */
  const actions = {
    favorite: (c) => {
      c.userFav = !c.userFav;
      commit();
    },
    emergency: (c) => {
      c.userEmergency = !c.userEmergency;
      commit();
    },
    edit: (c) => {
      editingId = c.id;
      fillForm(c);
      openModal("Edit Contact");
    },
    delete: confirmDelete,
  };

  // One listener handles every button inside the contact cards.
  ui.cards.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const contact = contacts.find((c) => c.id === btn.dataset.id);
    if (contact) actions[btn.dataset.action](contact);
  });

  $("addContactBtn").addEventListener("click", () => {
    editingId = null;
    openModal("Add New Contact");
  });
  $("closeModalBtn").addEventListener("click", closeModal);
  $("cancelModalBtn").addEventListener("click", closeModal);
  ui.modal.addEventListener("click", (e) => {
    if (e.target === ui.modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ui.modal.classList.contains("d-flex"))
      closeModal();
  });

  ui.form.addEventListener("submit", (e) => {
    e.preventDefault();
    saveContact();
  });
  rules.forEach((r) => r.input.addEventListener("input", () => validate(r)));
  ui.search.addEventListener("input", render);

  ui.avatarInput.addEventListener("change", () => {
    const file = ui.avatarInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target.result);
    reader.readAsDataURL(file);
  });

  render();
})();
