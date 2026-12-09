(() => {
  "use strict";

  const STORAGE_KEY = "onlycars-demo-v1";
  const DEFAULT_SERVICES = [
    { name: "Ölwechsel", price: "ab CHF 89.–", duration: "ca. 45 Min." },
    { name: "Reifenwechsel", price: "ab CHF 60.–", duration: "ca. 30 Min." },
    { name: "Reparatur", price: "nach Aufwand", duration: "nach Absprache" }
  ];
  const DEFAULT_HOURS = [
    { day: "Montag", closed: false, start: "08:00", end: "18:00" },
    { day: "Dienstag", closed: false, start: "08:00", end: "18:00" },
    { day: "Mittwoch", closed: false, start: "08:00", end: "18:00" },
    { day: "Donnerstag", closed: false, start: "08:00", end: "18:00" },
    { day: "Freitag", closed: false, start: "08:00", end: "18:00" },
    { day: "Samstag", closed: true, start: "09:00", end: "13:00" },
    { day: "Sonntag", closed: true, start: "09:00", end: "13:00" }
  ];
  const DEFAULT_DATA = {
    bookings: [],
    users: [],
    profile: null,
    session: null,
    services: DEFAULT_SERVICES,
    hours: DEFAULT_HOURS,
    notifications: [],
    staff: { name: "Werkstattteam", email: "info@onlycars.ch" }
  };
  const data = loadData();
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const page = document.body.dataset.page;

  function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(stored);
    return {
      ...structuredClone(DEFAULT_DATA),
      ...parsed,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      users: Array.isArray(parsed.users) ? parsed.users.map(user => ({ email: user.email })) : [],
      services: Array.isArray(parsed.services) ? parsed.services : structuredClone(DEFAULT_SERVICES),
      hours: Array.isArray(parsed.hours) ? parsed.hours : structuredClone(DEFAULT_HOURS),
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      staff: parsed.staff || structuredClone(DEFAULT_DATA.staff)
    };
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function id() {
    return globalThis.crypto?.randomUUID?.() || `oc-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function parseLocalDate(value) {
    if (!value) return null;
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day, 12);
  }

  function formatDate(value, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
    const date = parseLocalDate(value);
    return date ? new Intl.DateTimeFormat("de-CH", options).format(date) : "Noch nicht gewählt";
  }

  function showToast(message, type = "success") {
    const region = $("#toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "is-error" : "is-success"}`;
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    toast.textContent = message;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 4200);
  }

  function addNotification(message, bookingId = null) {
    data.notifications.unshift({ id: id(), message, bookingId, date: new Date().toISOString(), read: false });
  }

  function serviceDetails(name) {
    return data.services.find(service => service.name === name) || DEFAULT_SERVICES.find(service => service.name === name) || { name: name || "Leistung", price: "auf Anfrage", duration: "nach Absprache" };
  }

  function statusClass(status) {
    if (status === "Bestätigt") return "is-confirmed";
    if (status === "Abgeschlossen") return "is-complete";
    if (status === "Abgelehnt") return "is-rejected";
    return "";
  }

  function statusPill(status) {
    return `<span class="status-pill ${statusClass(status)}">${escapeHtml(status || "Offen")}</span>`;
  }

  function setModal(content) {
    const modal = $("#action-modal");
    const target = $("[data-modal-content]", modal);
    if (!modal || !target) return;
    target.innerHTML = content;
    const title = $("h2", target);
    if (title) title.id = "action-modal-title";
    modal.showModal();
  }

  function closeModal(target) {
    const modal = target?.closest("dialog") || $("dialog[open]");
    if (modal) modal.close();
  }

  function initHome() {
    if (location.hash) {
      const target = $(location.hash);
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
  }

  const booking = {
    service: "",
    date: "",
    time: "",
    vehicle: "",
    plate: "",
    mileage: "",
    insurance: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    note: "",
    terms: false,
    file: null,
    variant: 1,
    step: 0,
    submitting: false,
    month: new Date(2026, 11, 1)
  };

  function getActiveBookingPanel() {
    return $(`[data-variant-panel="${booking.variant}"]`);
  }

  function setVariant(value) {
    if (booking.submitting) return;
    booking.variant = Number(value);
    $$(".variant-button").forEach(button => {
      const active = Number(button.dataset.variant) === booking.variant;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $$("[data-variant-panel]").forEach(panel => panel.classList.toggle("is-visible", Number(panel.dataset.variantPanel) === booking.variant));
    updateBookingView();
    if (booking.variant === 1) setWizardStep(booking.step);
  }

  function syncBookingInputs(name, value, source) {
    booking[name] = value;
    if (name === "service" && booking.date && booking.time && !availableTimes(booking.date).some(slot => slot.time === booking.time && slot.available)) {
      booking.time = "";
    }
    $$(`#booking-form [name="${name}"], #booking-form [data-state-name="${name}"]`).forEach(input => {
      if (input === source || input.type === "file") return;
      if (input.type === "radio") input.checked = input.value === value;
      else if (input.type === "checkbox") input.checked = Boolean(value);
      else input.value = value ?? "";
    });
    updateBookingView();
  }

  function renderCalendarGroup(group) {
    const container = $(`[data-calendar="${group}"]`);
    if (!container) return;
    const month = booking.month;
    const firstWeekday = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const today = localDateString(new Date());
    const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
    const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const prevDisabled = monthStart <= currentMonthStart;
    const weekdays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    let cells = weekdays.map(day => `<div class="calendar-weekday" aria-hidden="true">${day}</div>`).join("");
    for (let blank = 0; blank < firstWeekday; blank += 1) cells += '<span class="calendar-blank" aria-hidden="true"></span>';
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(month.getFullYear(), month.getMonth(), day, 12);
      const dateKey = localDateString(date);
      const disabled = dateKey < today || date.getDay() === 0;
      const selected = dateKey === booking.date;
      const dayName = formatDate(dateKey, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      cells += `<button type="button" class="calendar-day ${selected ? "is-selected" : ""}" data-calendar-date="${dateKey}" aria-label="${escapeHtml(dayName)}${date.getDay() === 0 ? ", geschlossen" : ""}" aria-pressed="${selected}" ${disabled ? "disabled" : ""}>${day}</button>`;
    }
    const monthName = new Intl.DateTimeFormat("de-CH", { month: "long", year: "numeric" }).format(month);
    container.innerHTML = `<div class="calendar-header"><h3>${escapeHtml(monthName)}</h3><div class="calendar-nav"><button type="button" class="icon-button" data-month-change="-1" aria-label="Vorheriger Monat" ${prevDisabled ? "disabled" : ""}>‹</button><button type="button" class="icon-button" data-month-change="1" aria-label="Nächster Monat">›</button></div></div><div class="calendar-grid">${cells}</div><p class="calendar-legend">Vergangene Tage und Sonntage sind geschlossen.</p>`;
  }

  function availableTimes(dateKey) {
    if (!dateKey) return [];
    const date = parseLocalDate(dateKey);
    if (!date || date.getDay() === 0 || dateKey < localDateString(new Date()) || date.getDate() % 11 === 0) return [];
    const weekday = (date.getDay() + 6) % 7;
    const hours = data.hours[weekday];
    if (!hours || hours.closed || !/^\d{2}:\d{2}$/.test(hours.start) || !/^\d{2}:\d{2}$/.test(hours.end)) return [];
    const toMinutes = value => {
      const [hour, minute] = value.split(":").map(Number);
      return hour * 60 + minute;
    };
    const opening = toMinutes(hours.start);
    const closing = toMinutes(hours.end);
    const allTimes = ["08:00", "09:00", "10:30", "13:00", "14:30", "16:00"];
    return allTimes.filter(time => toMinutes(time) >= opening && toMinutes(time) + serviceMinutes(booking.service) <= closing).map((time, index) => ({
      time,
      available: (date.getDate() + index) % 4 !== 0
    }));
  }

  function renderSlots(group) {
    const container = $(`[data-slots="${group}"]`);
    if (!container) return;
    if (!booking.date) {
      container.innerHTML = '<div class="empty-state"><p>Bitte wählen Sie zuerst einen verfügbaren Tag.</p></div>';
      return;
    }
    const times = availableTimes(booking.date);
    if (!times.some(slot => slot.available)) {
      container.innerHTML = `<div class="empty-state"><p>An diesem Tag sind keine Termine mehr frei.</p><button class="small-button" type="button" data-next-free>Nächsten freien Tag wählen</button></div>`;
      return;
    }
    container.innerHTML = times.map(slot => `<button type="button" class="slot-button ${booking.time === slot.time ? "is-selected" : ""}" data-slot-time="${slot.time}" aria-pressed="${booking.time === slot.time}" ${slot.available ? "" : 'disabled aria-label="' + slot.time + ', belegt"'}>${slot.time}${slot.available ? " · Frei" : " · Belegt"}</button>`).join("");
  }

  function renderServiceChoices() {
    const icons = ["◉", "◌", "⌁", "✦"];
    $$(".service-select-grid").forEach(grid => {
      const variant = grid.closest("[data-variant-panel]")?.dataset.variantPanel || "1";
      grid.innerHTML = data.services.map((service, index) => `<label class="service-choice card"><input type="radio" name="service-${variant}" data-state-name="service" value="${escapeHtml(service.name)}"><span class="choice-check" aria-hidden="true">✓</span><span class="service-icon" aria-hidden="true">${icons[index % icons.length]}</span><strong>${escapeHtml(service.name)}</strong><span>${escapeHtml(service.price)}${service.duration ? ` · ${escapeHtml(service.duration)}` : ""}</span></label>`).join("");
    });
  }

  function renderSummary(name) {
    const container = $(`[data-summary="${name}"]`);
    if (!container) return;
    const service = serviceDetails(booking.service);
    const rows = [
      ["Leistung", booking.service || "Noch nicht gewählt"],
      ["Datum", booking.date ? formatDate(booking.date, { day: "numeric", month: "long", year: "numeric" }) : "Noch nicht gewählt"],
      ["Zeit", booking.time || "Noch nicht gewählt"],
      ["Fahrzeug", booking.vehicle || "Noch nicht eingetragen"],
      ["Kontrollschild", booking.plate || "Noch nicht eingetragen"],
      ["Preis", booking.service ? service.price : "Noch nicht gewählt"]
    ];
    if (booking.insurance.trim()) rows.splice(5, 0, ["Versicherung", booking.insurance]);
    const markup = rows.map(([label, value]) => `<div class="summary-row"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`).join("");
    container.innerHTML = name === "split" ? markup : `<div class="review-rows">${markup}</div>`;
  }

  function updateBookingView() {
    if (!$("#booking-form")) return;
    ["wizard", "split", "quick"].forEach(renderCalendarGroup);
    ["wizard", "split", "quick"].forEach(renderSlots);
    ["wizard", "split", "quick"].forEach(renderSummary);
    $$(".service-choice input[data-state-name='service']").forEach(input => { input.checked = input.value === booking.service; });
    const banner = $("[data-next-slot]");
    if (banner) {
      const next = findNextAvailable();
      banner.textContent = next ? `${formatDate(next.date, { weekday: "long", day: "numeric", month: "long" })} · ${next.time} Uhr` : "Aktuell keine freien Zeiten gefunden.";
    }
  }

  function findNextAvailable() {
    const start = new Date();
    for (let offset = 0; offset < 100; offset += 1) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset, 12);
      if (date.getDay() === 0) continue;
      const key = localDateString(date);
      const slot = availableTimes(key).find(item => item.available);
      if (slot) return { date: key, time: slot.time };
    }
    return null;
  }

  function chooseNextFreeDate() {
    const start = parseLocalDate(booking.date) || new Date();
    for (let offset = 1; offset <= 100; offset += 1) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset, 12);
      if (date.getDay() === 0) continue;
      const key = localDateString(date);
      const available = availableTimes(key).find(slot => slot.available);
      if (available) {
        booking.month = new Date(date.getFullYear(), date.getMonth(), 1);
        booking.date = key;
        booking.time = available.time;
        updateBookingView();
        return;
      }
    }
    showToast("Leider wurde kein freier Tag gefunden.", "error");
  }

  function setWizardStep(step) {
    booking.step = Math.max(0, Math.min(3, step));
    $$("[data-wizard-step]").forEach(panel => panel.classList.toggle("is-visible", Number(panel.dataset.wizardStep) === booking.step));
    $$("[data-step-label]").forEach(item => {
      const index = Number(item.dataset.stepLabel);
      item.classList.toggle("is-current", index === booking.step);
      item.classList.toggle("is-complete", index < booking.step);
    });
    const progress = $("#step-progress");
    if (progress) progress.style.width = `${(booking.step / 3) * 100}%`;
    $("#wizard-back")?.toggleAttribute("disabled", booking.step === 0);
    $("#wizard-next")?.classList.toggle("is-hidden", booking.step === 3);
    $("#wizard-submit")?.classList.toggle("is-hidden", booking.step !== 3);
  }

  function fieldErrorMessage(name) {
    const messages = {
      vehicle: "Bitte geben Sie Marke und Modell Ihres Fahrzeugs ein (z. B. VW Golf).",
      plate: "Bitte geben Sie ein gültiges Kontrollschild ein (z. B. ZH 123 456).",
      mileage: "Bitte geben Sie den Kilometerstand nur in ganzen Zahlen an (z. B. 85 000).",
      note: "Ihre Bemerkung darf maximal 500 Zeichen lang sein.",
      file: "Datei nicht unterstützt oder zu gross. Bitte laden Sie JPG, PNG oder PDF bis max. 10 MB hoch.",
      firstName: "Bitte geben Sie Ihren Vornamen ein.",
      lastName: "Bitte geben Sie Ihren Nachnamen ein.",
      email: "Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@beispiel.ch).",
      phone: "Bitte geben Sie eine gültige Telefonnummer für Rückfragen an (z. B. 079 123 45 67).",
      terms: "Bitte akzeptieren Sie die AGB und Datenschutzerklärung, um verbindlich zu buchen."
    };
    if (name === "vehicle") return booking.vehicle.trim().length >= 2 && booking.vehicle.trim().length <= 60 ? "" : messages.vehicle;
    if (name === "plate") return /^[A-Z]{2}\s?\d{2,3}\s?\d{3}$/i.test(booking.plate.trim()) ? "" : messages.plate;
    if (name === "mileage") {
      const mileage = booking.mileage.trim();
      const ungrouped = mileage.replace(/\s/g, "");
      return !mileage || (/^(?:\d{1,6}|\d{1,3}\s\d{3})$/.test(mileage) && /^\d+$/.test(ungrouped) && Number(ungrouped) <= 999999) ? "" : messages.mileage;
    }
    if (name === "note") return booking.note.length <= 500 ? "" : messages.note;
    if (name === "file") {
      if (!booking.file) return "";
      const file = booking.file;
      const validType = /\.(jpe?g|png|pdf)$/i.test(file.name);
      return validType && file.size <= 10 * 1024 * 1024 ? "" : messages.file;
    }
    if (name === "firstName" || name === "lastName") return /^[\p{L}][\p{L}\s-]{1,}$/u.test(booking[name].trim()) ? "" : messages[name];
    if (name === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(booking.email.trim()) ? "" : messages.email;
    if (name === "phone") return (booking.phone.match(/\d/g) || []).length >= 10 ? "" : messages.phone;
    if (name === "terms") return booking.terms ? "" : messages.terms;
    return "";
  }

  function setBookingError(name, message) {
    const active = getActiveBookingPanel();
    const errors = $$(`[data-error="${name}"]`, active || document);
    errors.forEach(error => { error.textContent = message; });
    const inputs = $$(`[name="${name}"]`, active || document);
    inputs.forEach(input => {
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });
  }

  function validateBookingFields(names) {
    let valid = true;
    let firstInvalid = null;
    names.forEach(name => {
      const message = fieldErrorMessage(name);
      setBookingError(name, message);
      if (message) {
        valid = false;
        firstInvalid ||= $(`[name="${name}"]`, getActiveBookingPanel() || document);
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return valid;
  }

  function validateServiceAndDate() {
    if (!booking.service) {
      showToast("Bitte wählen Sie eine Leistung aus.", "error");
      $(".service-choice input[data-state-name='service']", getActiveBookingPanel())?.focus();
      return false;
    }
    if (!booking.date || !booking.time || !availableTimes(booking.date).some(slot => slot.time === booking.time && slot.available)) {
      booking.time = "";
      updateBookingView();
      showToast("Bitte wählen Sie einen verfügbaren Tag und eine Uhrzeit aus.", "error");
      const calendar = $(".calendar", getActiveBookingPanel());
      calendar?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  }

  function bookingSummaryText() {
    return `${booking.service}; ${formatDate(booking.date, { day: "numeric", month: "long", year: "numeric" })}, ${booking.time} Uhr`;
  }

  function bookingSubmit(event) {
    event.preventDefault();
    if (booking.submitting) return;
    if (!validateServiceAndDate()) return;
    const fields = ["vehicle", "plate", "mileage", "note", "file", "firstName", "lastName", "email", "phone", "terms"];
    if (!validateBookingFields(fields)) return;
    const form = $("#booking-form");
    const submitter = event.submitter || $("button[type='submit']:not(.is-hidden)", form);
    if (!submitter || submitter.disabled) return;
    booking.submitting = true;
    const submitButtons = $$("button[type='submit']", form);
    submitButtons.forEach(button => { button.disabled = true; });
    $$(".variant-button").forEach(button => { button.disabled = true; });
    submitter.classList.add("is-loading");
    submitter.setAttribute("aria-busy", "true");
    window.setTimeout(() => {
      try {
        const bookingRecord = {
          id: id(),
          service: booking.service,
          date: booking.date,
          time: booking.time,
          startTime: booking.time,
          endTime: addMinutesToTime(booking.time, serviceMinutes(booking.service)),
          vehicle: booking.vehicle.trim(),
          plate: booking.plate.trim().toUpperCase(),
          mileage: booking.mileage.trim(),
          insurance: booking.insurance.trim(),
          firstName: booking.firstName.trim(),
          lastName: booking.lastName.trim(),
          email: booking.email.trim().toLowerCase(),
          phone: booking.phone.trim(),
          note: booking.note.trim(),
          fileName: booking.file?.name || "",
          status: "Offen",
          createdAt: new Date().toISOString()
        };
        const previousProfile = data.profile;
        data.bookings.unshift(bookingRecord);
        addNotification(`Neue Terminanfrage: ${bookingRecord.firstName} ${bookingRecord.lastName} · ${bookingRecord.service}`, bookingRecord.id);
        if (data.session?.role === "customer" && data.session.email === bookingRecord.email) {
          data.profile = { ...(data.profile || {}), firstName: bookingRecord.firstName, lastName: bookingRecord.lastName, email: bookingRecord.email, phone: bookingRecord.phone };
        }
        try {
          saveData();
        } catch (error) {
          data.bookings = data.bookings.filter(item => item.id !== bookingRecord.id);
          data.notifications = data.notifications.filter(item => item.bookingId !== bookingRecord.id);
          data.profile = previousProfile;
          console.error("OnlyCars could not persist this booking.", error);
          showToast("Buchung konnte in diesem Browser nicht gespeichert werden. Bitte prüfen Sie den verfügbaren Speicher.", "error");
          return;
        }
        showConfirmation(bookingRecord);
      } finally {
        booking.submitting = false;
        submitButtons.forEach(button => { button.disabled = false; });
        $$(".variant-button").forEach(button => { button.disabled = false; });
        submitter.classList.remove("is-loading");
        submitter.removeAttribute("aria-busy");
      }
    }, 650);
  }

  function serviceMinutes(service) {
    return service === "Ölwechsel" ? 45 : service === "Reifenwechsel" ? 30 : 60;
  }

  function addMinutesToTime(value, amount) {
    const [hours, minutes] = value.split(":").map(Number);
    const total = hours * 60 + minutes + amount;
    return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function showConfirmation(record) {
    const modal = $("#confirmation-modal");
    if (!modal) return;
    $("[data-confirmation-message]", modal).textContent = `Ihre Terminanfrage ist im Browser gespeichert. Unser Team meldet sich unter ${record.email}, um den Termin zu bestätigen.`;
    $("[data-confirmation-summary]", modal).innerHTML = `<div class="summary-row"><span>Leistung</span><strong>${escapeHtml(record.service)}</strong></div><div class="summary-row"><span>Termin</span><strong>${escapeHtml(formatDate(record.date, { weekday: "long", day: "numeric", month: "long" }))} · ${escapeHtml(record.time)}</strong></div><div class="summary-row"><span>Fahrzeug</span><strong>${escapeHtml(record.vehicle)} · ${escapeHtml(record.plate)}</strong></div>`;
    modal.showModal();
  }

  function initBooking() {
    const form = $("#booking-form");
    if (!form) return;
    const monthStartToday = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    if (booking.month < monthStartToday) booking.month = monthStartToday;
    renderServiceChoices();
    form.addEventListener("input", event => {
      const input = event.target;
      const name = input.dataset.stateName || input.name;
      if (!name || !(name in booking) || input.type === "file") return;
      syncBookingInputs(name, input.type === "checkbox" ? input.checked : input.value, input);
      const error = $(`[data-error="${name}"]`, getActiveBookingPanel());
      if (error?.textContent) setBookingError(name, fieldErrorMessage(name));
    });
    form.addEventListener("change", event => {
      const input = event.target;
      if (input.name === "file") {
        booking.file = input.files?.[0] || null;
        updateBookingView();
        const message = fieldErrorMessage("file");
        setBookingError("file", message);
      } else if ((input.dataset.stateName || input.name) === "service") {
        syncBookingInputs("service", input.value, input);
      } else if ((input.dataset.stateName || input.name) === "terms") {
        syncBookingInputs("terms", input.checked, input);
      } else if (input.name && input.name in booking) {
        syncBookingInputs(input.name, input.value, input);
      }
    });
    form.addEventListener("click", event => {
      const monthButton = event.target.closest("[data-month-change]");
      if (monthButton) {
        booking.month = new Date(booking.month.getFullYear(), booking.month.getMonth() + Number(monthButton.dataset.monthChange), 1);
        booking.date = "";
        booking.time = "";
        updateBookingView();
        return;
      }
      const dateButton = event.target.closest("[data-calendar-date]");
      if (dateButton && !dateButton.disabled) {
        booking.date = dateButton.dataset.calendarDate;
        booking.time = "";
        updateBookingView();
        return;
      }
      const slotButton = event.target.closest("[data-slot-time]");
      if (slotButton && !slotButton.disabled) {
        booking.time = slotButton.dataset.slotTime;
        updateBookingView();
        return;
      }
      if (event.target.closest("[data-next-free]")) chooseNextFreeDate();
    });
    form.addEventListener("submit", bookingSubmit);
    $$(".variant-button").forEach(button => button.addEventListener("click", () => setVariant(button.dataset.variant)));
    $("#wizard-back")?.addEventListener("click", () => setWizardStep(booking.step - 1));
    $("#wizard-next")?.addEventListener("click", () => {
      if (booking.step === 0 && !booking.service) return void showToast("Bitte wählen Sie eine Leistung aus.", "error");
      if (booking.step === 1 && !validateServiceAndDate()) return;
      if (booking.step === 2 && !validateBookingFields(["vehicle", "plate", "mileage", "note", "file", "firstName", "lastName", "email", "phone", "terms"])) return;
      setWizardStep(booking.step + 1);
    });
    $("#lookup-plate")?.addEventListener("click", () => {
      const plate = booking.plate.trim().toUpperCase();
      if (!/^[A-Z]{2}\s?\d{2,3}\s?\d{3}$/.test(plate)) {
        setVariant(3);
        setBookingError("plate", fieldErrorMessage("plate"));
        $("[data-variant-panel='3'] [name='plate']")?.focus();
        return;
      }
      const match = data.bookings.find(item => item.plate.toUpperCase() === plate);
      const vehicle = match?.vehicle || "VW Golf";
      syncBookingInputs("vehicle", vehicle, null);
      showToast(match ? `Fahrzeug ${vehicle} gefunden.` : `Demo-Fahrzeug ${vehicle} ergänzt.`);
    });
    $("#next-slot")?.addEventListener("click", () => {
      const next = findNextAvailable();
      if (!next) return showToast("Leider wurde kein freier Termin gefunden.", "error");
      booking.date = next.date;
      booking.time = next.time;
      const date = parseLocalDate(next.date);
      booking.month = new Date(date.getFullYear(), date.getMonth(), 1);
      updateBookingView();
      showToast(`${formatDate(next.date, { day: "numeric", month: "long" })} um ${next.time} Uhr ausgewählt.`);
    });
    $$("[data-close-modal]").forEach(button => button.addEventListener("click", event => closeModal(event.currentTarget)));
    $("#confirmation-modal")?.addEventListener("click", event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    });
    updateBookingView();
    setWizardStep(0);
  }

  function initLogin() {
    const form = $("[data-login-form]");
    if (!form) return;
    const params = new URLSearchParams(location.search);
    let mode = params.get("role") === "staff" ? "staff" : params.get("mode") === "register" ? "register" : "login";

    function setMode(nextMode) {
      mode = nextMode;
      $$("[data-login-mode]").forEach(button => {
        const active = button.dataset.loginMode === mode;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", String(active));
      });
      const title = $("[data-login-title]");
      const description = $("[data-login-description]");
      const submit = $("[data-login-submit]");
      const confirmField = $("[data-confirm-password-field]");
      const reset = $("[data-reset-password]");
      const note = $("[data-demo-note]");
      if (title) title.textContent = mode === "staff" ? "Werkstatt-Login" : mode === "register" ? "Konto erstellen" : mode === "reset" ? "Passwort zurücksetzen" : "Anmelden";
      if (description) description.textContent = mode === "staff" ? "Melden Sie sich für den geschützten Werkstattbereich an." : mode === "register" ? "Mit einem Konto sehen Sie Ihre Termine gesammelt." : mode === "reset" ? "Geben Sie Ihre E-Mail-Adresse ein. In dieser Demo wird kein E-Mail versendet." : "Greifen Sie auf Ihre Termine und Fahrzeugangaben zu.";
      if (submit) submit.textContent = mode === "staff" ? "Werkstatt öffnen" : mode === "register" ? "Konto erstellen" : mode === "reset" ? "Zurücksetzen" : "Anmelden";
      confirmField?.classList.toggle("is-hidden", mode !== "register");
      const passInput = $("[name='password']", form);
      if (passInput) passInput.closest(".field").classList.toggle("is-hidden", mode === "reset");
      if (reset) reset.classList.toggle("is-hidden", mode !== "login");
      if (note) note.textContent = mode === "staff" ? "Prototyp: Demo-Werkstattzugang, keine echte Authentifizierung." : mode === "reset" ? "Zurücksetzen ist eine Demo. Es werden keine E-Mails versendet." : "Demo-Kundenlogin: Passwörter werden nicht überprüft oder gespeichert. Ein Konto ist optional.";
      $("[data-login-feedback]").textContent = "";
      form.reset();
    }

    function loginError(name, message) {
      const target = $(`[data-error="${name}"]`, form);
      if (target) target.textContent = message;
      const input = $(`[name="${name}"]`, form);
      input?.setAttribute("aria-invalid", "true");
      input?.focus();
    }

    $$("[data-login-mode]").forEach(button => button.addEventListener("click", () => setMode(button.dataset.loginMode)));
    $("[data-reset-password]")?.addEventListener("click", () => setMode("reset"));
    form.addEventListener("input", event => {
      const error = $(`[data-error="${event.target.name}"]`, form);
      if (error) error.textContent = "";
      event.target.removeAttribute("aria-invalid");
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const email = $("[name='email']", form).value.trim().toLowerCase();
      const password = $("[name='password']", form).value;
      const confirm = $("[name='confirmPassword']", form).value;
      const feedback = $("[data-login-feedback]");
      feedback.textContent = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return loginError("email", "Bitte geben Sie eine gültige E-Mail-Adresse ein.");
      if (mode === "reset") {
        feedback.textContent = "Zurücksetzen ist in der Demo simuliert. Es wurde keine E-Mail versendet.";
        feedback.classList.add("is-success");
        return;
      }
      if (password.length < 8) return loginError("password", "Das Passwort muss mindestens 8 Zeichen lang sein.");
      if (mode === "register") {
        if (password !== confirm) return loginError("confirmPassword", "Die Passwörter stimmen nicht überein.");
        const existing = data.users.find(user => user.email === email);
        if (existing) return loginError("email", "Für diese E-Mail-Adresse besteht bereits ein Konto.");
        data.users.push({ email });
        data.profile = { ...(data.profile || {}), email, notifications: true };
        data.session = { role: "customer", email };
      } else if (mode === "staff") {
        data.session = { role: "staff", email };
      } else {
        const user = data.users.find(item => item.email === email);
        if (!user) {
          feedback.textContent = "E-Mail-Adresse oder Passwort ist nicht korrekt. Sie können auch ohne Konto buchen.";
          feedback.classList.remove("is-success");
          return;
        }
        data.session = { role: "customer", email };
      }
      saveData();
      const target = data.session.role === "staff" ? "./termine.html#workshop" : "./termine.html#customer";
      location.href = target;
    });
    setMode(mode);
  }

  function bookingsForCustomer() {
    const email = data.session?.role === "customer" ? data.session.email : "";
    return email ? data.bookings.filter(item => item.email === email) : data.bookings;
  }

  function renderCustomerAppointments() {
    const container = $("[data-customer-appointments]");
    if (!container) return;
    const list = bookingsForCustomer().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    if (!list.length) {
      container.innerHTML = '<div class="empty-state"><h3>Noch keine kommenden Termine</h3><p>Ihre gebuchten Termine erscheinen hier. Sie können auch ohne Kundenkonto buchen.</p><a class="button" href="./termin.html">Termin buchen</a></div>';
      return;
    }
    container.innerHTML = `<div class="appointment-list">${list.map(item => `<article class="appointment-card card"><div><div class="appointment-date">${escapeHtml(formatDate(item.date, { weekday: "short", day: "numeric", month: "short" }))}</div><strong>${escapeHtml(item.time)} Uhr</strong></div><div><h3>${escapeHtml(item.service)}</h3><p>${escapeHtml(item.vehicle)} · ${escapeHtml(item.plate)}</p><p>${escapeHtml(item.status || "Offen")}</p></div><div class="appointment-actions">${statusPill(item.status || "Offen")}<button class="small-button" type="button" data-customer-detail="${escapeHtml(item.id)}">Details</button>${!["Abgeschlossen", "Abgelehnt"].includes(item.status) ? `<button class="small-button danger" type="button" data-customer-cancel="${escapeHtml(item.id)}">Absagen</button>` : ""}</div></article>`).join("")}</div>`;
  }

  function renderCustomerVehicles() {
    const container = $("[data-customer-vehicles]");
    if (!container) return;
    const bookings = bookingsForCustomer();
    const distinct = new Map();
    bookings.forEach(item => {
      const key = `${item.vehicle}|${item.plate}`;
      if (!distinct.has(key)) distinct.set(key, item);
    });
    if (!distinct.size) {
      container.innerHTML = '<div class="empty-state"><h3>Keine Fahrzeuge gespeichert</h3><p>Fahrzeuge aus Ihren Buchungsanfragen werden hier für Sie angezeigt.</p><a class="button button-secondary" href="./termin.html">Fahrzeug bei Terminbuchung erfassen</a></div>';
      return;
    }
    container.innerHTML = `<div class="vehicle-grid">${[...distinct.values()].map(item => `<article class="vehicle-card card"><span class="eyebrow">Gespeichertes Fahrzeug</span><h3>${escapeHtml(item.vehicle)}</h3><p>Kontrollschild: <strong>${escapeHtml(item.plate)}</strong></p><p>Kilometerstand: ${escapeHtml(item.mileage || "Nicht angegeben")}</p><p>Zuletzt gebucht: ${escapeHtml(formatDate(item.date, { day: "numeric", month: "long", year: "numeric" }))}</p></article>`).join("")}</div>`;
  }

  function renderCustomerProfile() {
    const container = $("[data-customer-profile]");
    if (!container) return;
    const profile = data.profile || {};
    container.innerHTML = `<form class="profile-card card" data-profile-form novalidate><div class="form-grid"><label class="field">Vorname<input name="firstName" value="${escapeHtml(profile.firstName || "")}" autocomplete="given-name"></label><label class="field">Nachname<input name="lastName" value="${escapeHtml(profile.lastName || "")}" autocomplete="family-name"></label><label class="field">E-Mail<input name="email" type="email" value="${escapeHtml(profile.email || data.session?.email || "")}" autocomplete="email"></label><label class="field">Telefon<input name="phone" type="tel" value="${escapeHtml(profile.phone || "")}" autocomplete="tel"></label><label class="field field-wide">Neues Passwort <small>(optional, mindestens 8 Zeichen)</small><input name="password" type="password" autocomplete="new-password"><small class="field-error" data-error="password"></small></label></div><label class="preference-row"><input type="checkbox" name="notifications" ${profile.notifications === false ? "" : "checked"}><span>Termin- und Serviceinformationen im Kundenbereich anzeigen</span></label><button class="button" type="submit">Änderungen speichern</button></form>`;
  }

  function showCustomerView(name) {
    $$("[data-customer-panel]").forEach(panel => panel.classList.toggle("is-visible", panel.dataset.customerPanel === name));
    $$("[data-customer-view]").forEach(button => button.classList.toggle("is-active", button.dataset.customerView === name));
  }

  function initPortal() {
    const customer = $("[data-customer-portal]");
    const staff = $("[data-staff-portal]");
    if (!customer || !staff) return;
    const role = data.session?.role;
    const isStaff = role === "staff" || location.hash === "#workshop";
    if (isStaff && role !== "staff") {
      location.href = "./login.html?role=staff";
      return;
    }
    customer.classList.toggle("is-hidden", isStaff);
    staff.classList.toggle("is-hidden", !isStaff);
    $("[data-logout]")?.toggleAttribute("hidden", !role);
    $("[data-login-link]")?.toggleAttribute("hidden", Boolean(role));
    const title = $("[data-portal-title]");
    const subtitle = $("[data-portal-subtitle]");
    if (isStaff) {
      if (title) title.textContent = "Werkstatt. Gut organisiert.";
      if (subtitle) subtitle.textContent = "Alle offenen Aufgaben und Termine an einem Ort.";
      renderStaffView(location.hash.startsWith("#workshop/") ? location.hash.split("/")[1] : "dashboard");
    } else {
      if (title) title.textContent = role === "customer" ? `Willkommen${data.profile?.firstName ? `, ${data.profile.firstName}` : ""}.` : "Ihre Termine auf einen Blick.";
      if (subtitle) subtitle.textContent = role === "customer" ? "Verwalten Sie Termine, Fahrzeuge und Ihre Kontaktdaten." : "Behalten Sie Termine und Fahrzeugangaben im Blick – oder buchen Sie ohne Konto.";
      renderCustomerAppointments();
      renderCustomerVehicles();
      renderCustomerProfile();
      showCustomerView(location.hash === "#profile" ? "profile" : location.hash === "#vehicles" ? "vehicles" : "appointments");
    }
    $$("[data-customer-view]").forEach(button => button.addEventListener("click", () => showCustomerView(button.dataset.customerView)));
    $$("[data-staff-view]").forEach(button => button.addEventListener("click", () => renderStaffView(button.dataset.staffView)));
    $("[data-logout]")?.addEventListener("click", () => {
      data.session = null;
      saveData();
      location.href = "./login.html";
    });
    $("[data-show-customer]")?.addEventListener("click", event => {
      event.preventDefault();
      data.session = null;
      saveData();
      customer.classList.remove("is-hidden");
      staff.classList.add("is-hidden");
      showCustomerView("appointments");
      $("[data-portal-title]").textContent = "Ihre Termine auf einen Blick.";
    });
    document.addEventListener("click", handlePortalClick);
    document.addEventListener("submit", handlePortalSubmit);
    $$("[data-close-modal]").forEach(button => button.addEventListener("click", event => closeModal(event.currentTarget)));
  }

  function filteredBookings(filterText = "", filterStatus = "") {
    let list = [...data.bookings];
    const needle = filterText.trim().toLowerCase();
    if (needle) list = list.filter(item => [item.firstName, item.lastName, item.email, item.vehicle, item.plate, item.service].join(" ").toLowerCase().includes(needle));
    if (filterStatus) list = list.filter(item => (item.status || "Offen") === filterStatus);
    return list.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }

  function bookingTable(list) {
    if (!list.length) return '<div class="empty-state"><h3>Keine Termine gefunden</h3><p>Ändern Sie den Filter oder erfassen Sie eine neue Anfrage.</p></div>';
    return `<div class="staff-table-wrap"><table class="staff-table"><thead><tr><th>Termin</th><th>Kunde</th><th>Leistung</th><th>Fahrzeug</th><th>Status</th><th>Aktionen</th></tr></thead><tbody>${list.map(item => `<tr><td>${escapeHtml(formatDate(item.date, { day: "numeric", month: "short", year: "numeric" }))}<br>${escapeHtml(item.time)} Uhr</td><td>${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)}<br>${escapeHtml(item.phone)}</td><td>${escapeHtml(item.service)}</td><td>${escapeHtml(item.vehicle)}<br>${escapeHtml(item.plate)}</td><td>${statusPill(item.status || "Offen")}</td><td><div class="staff-actions"><button class="small-button" data-staff-action="detail" data-id="${escapeHtml(item.id)}">Öffnen</button>${item.status !== "Abgeschlossen" && item.status !== "Abgelehnt" ? `<button class="small-button" data-staff-action="complete" data-id="${escapeHtml(item.id)}">Abschliessen</button>` : ""}${item.status === "Offen" ? `<button class="small-button danger" data-staff-action="reject" data-id="${escapeHtml(item.id)}">Ablehnen</button>` : ""}</div></td></tr>`).join("")}</tbody></table></div>`;
  }

  function renderStaffView(view, options = {}) {
    const target = $("[data-staff-content]");
    if (!target) return;
    $$("[data-staff-view]").forEach(button => button.classList.toggle("is-active", button.dataset.staffView === view));
    const open = data.bookings.filter(item => ["Offen", "Bestätigt"].includes(item.status || "Offen")).length;
    const upcoming = data.bookings.filter(item => item.date >= localDateString(new Date()) && item.status !== "Abgelehnt").length;
    if (view === "dashboard") {
      target.innerHTML = `<p class="eyebrow">W01 · Übersicht</p><div class="staff-toolbar"><div><h2>Guten Tag, ${escapeHtml(data.staff.name || "Werkstattteam")}.</h2><p class="muted">Hier ist die aktuelle Werkstattübersicht.</p></div><button class="button" data-staff-action="new">+ Neuer Termin</button></div><div class="staff-stats"><div class="stat-card"><strong>${open}</strong><span>Offene &amp; bestätigte Termine</span></div><div class="stat-card"><strong>${upcoming}</strong><span>Kommende Termine</span></div><div class="stat-card"><strong>${data.notifications.filter(item => !item.read).length}</strong><span>Neue Benachrichtigungen</span></div></div><div class="panel-heading"><h3>Nächste Termine</h3><button class="small-button" data-staff-view-link="appointments">Alle Termine ansehen</button></div>${bookingTable(filteredBookings().filter(item => item.date >= localDateString(new Date())).slice(0, 5))}`;
    } else if (view === "appointments") {
      const text = options.text || "";
      const status = options.status || "";
      target.innerHTML = `<p class="eyebrow">W02 · Terminverwaltung</p><div class="staff-toolbar"><div><h2>Termine</h2><p class="muted">Anfragen prüfen, bearbeiten und abschliessen.</p></div><button class="button" data-staff-action="new">+ Neuer Termin</button></div><form class="staff-toolbar" data-filter-form><label class="field">Suchen<input name="query" value="${escapeHtml(text)}" placeholder="Kunde, Kontrollschild …"></label><label class="field">Status<select name="status"><option value="">Alle Status</option>${["Offen", "Bestätigt", "Abgeschlossen", "Abgelehnt"].map(item => `<option ${status === item ? "selected" : ""}>${item}</option>`).join("")}</select></label><button class="button button-secondary" type="submit">Filter anwenden</button></form>${bookingTable(filteredBookings(text, status))}`;
    } else if (view === "detail") {
      const item = data.bookings.find(record => record.id === options.id);
      if (!item) return renderStaffView("appointments");
      target.innerHTML = `<p class="eyebrow">W03 · Termindetails</p><div class="panel-heading"><div><h2>${escapeHtml(item.service)}</h2><p>${escapeHtml(formatDate(item.date))} · ${escapeHtml(item.time)} Uhr ${statusPill(item.status || "Offen")}</p></div><button class="small-button" data-staff-view-link="appointments">← Zurück zu Terminen</button></div><div class="detail-grid"><div class="detail-item"><span>Kunde</span><strong>${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)}</strong></div><div class="detail-item"><span>Kontakt</span><strong><a href="tel:${escapeHtml(item.phone)}">${escapeHtml(item.phone)}</a><br><a href="mailto:${escapeHtml(item.email)}">${escapeHtml(item.email)}</a></strong></div><div class="detail-item"><span>Fahrzeug</span><strong>${escapeHtml(item.vehicle)} · ${escapeHtml(item.plate)}</strong></div><div class="detail-item"><span>Kilometerstand</span><strong>${escapeHtml(item.mileage || "Nicht angegeben")}</strong></div><div class="detail-item"><span>Versicherung / Policennummer</span><strong>${escapeHtml(item.insurance || "Nicht angegeben")}</strong></div><div class="detail-item"><span>Bemerkung</span><strong>${escapeHtml(item.note || "Keine Bemerkung")}</strong></div><div class="detail-item"><span>Datei</span><strong>${escapeHtml(item.fileName || "Keine Datei")}</strong></div></div><div class="detail-actions"><button class="button button-secondary" data-staff-action="edit" data-id="${escapeHtml(item.id)}">Bearbeiten (W04)</button>${item.status === "Offen" ? `<button class="button button-secondary" data-staff-action="reject" data-id="${escapeHtml(item.id)}">Ablehnen (W12)</button>` : ""}${item.status !== "Abgeschlossen" && item.status !== "Abgelehnt" ? `<button class="button" data-staff-action="complete" data-id="${escapeHtml(item.id)}">Abschliessen (W13)</button>` : ""}</div>`;
    } else if (view === "edit") {
      const item = data.bookings.find(record => record.id === options.id);
      if (!item) return renderStaffView("appointments");
      target.innerHTML = `<p class="eyebrow">W04 · Termin bearbeiten</p><h2>Termin bearbeiten</h2><form class="staff-form" data-edit-booking="${escapeHtml(item.id)}" novalidate><label class="field">Datum<input name="date" type="date" value="${escapeHtml(item.date)}"><small class="field-error" data-error="date"></small></label><label class="field">Startzeit<input name="startTime" type="time" value="${escapeHtml(item.startTime || item.time)}"><small class="field-error" data-error="startTime"></small></label><label class="field">Endzeit<input name="endTime" type="time" value="${escapeHtml(item.endTime || addMinutesToTime(item.time, 45))}"><small class="field-error" data-error="endTime"></small></label><label class="field">Status<select name="status">${["Offen", "Bestätigt", "Abgeschlossen", "Abgelehnt"].map(status => `<option ${status === item.status ? "selected" : ""}>${status}</option>`).join("")}</select></label><div class="field-wide"><button class="button" type="submit">Änderungen speichern</button> <button class="small-button" type="button" data-staff-action="detail" data-id="${escapeHtml(item.id)}">Abbrechen</button></div></form>`;
    } else if (view === "customers") {
      const customers = new Map();
      data.bookings.forEach(item => { if (!customers.has(item.email)) customers.set(item.email, item); });
      target.innerHTML = `<p class="eyebrow">W05 · Kunden</p><h2>Kunden</h2><p class="muted">Kontaktangaben aus eingegangenen Terminanfragen.</p>${customers.size ? `<div class="staff-table-wrap"><table class="staff-table"><thead><tr><th>Name</th><th>E-Mail</th><th>Telefon</th><th>Letzter Termin</th><th>Fahrzeuge</th></tr></thead><tbody>${[...customers.values()].map(customer => `<tr><td>${escapeHtml(customer.firstName)} ${escapeHtml(customer.lastName)}</td><td><a href="mailto:${escapeHtml(customer.email)}">${escapeHtml(customer.email)}</a></td><td><a href="tel:${escapeHtml(customer.phone)}">${escapeHtml(customer.phone)}</a></td><td>${escapeHtml(formatDate(customer.date, { day: "numeric", month: "short", year: "numeric" }))}</td><td>${escapeHtml(customer.vehicle)} · ${escapeHtml(customer.plate)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty-state"><h3>Noch keine Kunden</h3><p>Kontaktdaten erscheinen nach einer Buchung.</p></div>'}`;
    } else if (view === "vehicles") {
      const records = new Map();
      data.bookings.forEach(item => {
        const key = `${item.vehicle}|${item.plate}`;
        const record = records.get(key) || { vehicle: item, nextDate: "" };
        if (record.vehicle.date < item.date) record.vehicle = item;
        if (item.date >= localDateString(new Date()) && !["Abgelehnt", "Abgeschlossen"].includes(item.status) && (!record.nextDate || item.date < record.nextDate)) record.nextDate = item.date;
        records.set(key, record);
      });
      target.innerHTML = `<p class="eyebrow">W06 · Fahrzeugdaten</p><h2>Gespeicherte Kundenfahrzeuge</h2><p class="staff-note">Dies sind gespeicherte Kundenfahrzeugdaten zur Vorbereitung von Terminen – keine Live-Belegungsübersicht physischer Werkstattplätze.</p>${records.size ? `<div class="staff-table-wrap"><table class="staff-table"><thead><tr><th>Marke &amp; Modell</th><th>Kontrollschild</th><th>Kunde</th><th>Kilometerstand</th><th>Nächster Termin</th></tr></thead><tbody>${[...records.values()].map(record => { const vehicle = record.vehicle; return `<tr><td>${escapeHtml(vehicle.vehicle)}</td><td>${escapeHtml(vehicle.plate)}</td><td>${escapeHtml(vehicle.firstName)} ${escapeHtml(vehicle.lastName)}</td><td>${escapeHtml(vehicle.mileage || "Nicht angegeben")}</td><td>${record.nextDate ? escapeHtml(formatDate(record.nextDate, { day: "numeric", month: "short", year: "numeric" })) : "Kein Termin geplant"}</td></tr>`; }).join("")}</tbody></table></div>` : '<div class="empty-state"><h3>Keine gespeicherten Kundenfahrzeuge</h3><p>Nach der ersten Terminanfrage werden Fahrzeugdaten hier für die Vorbereitung angezeigt.</p></div>'}`;
    } else if (view === "services") {
      target.innerHTML = `<p class="eyebrow">W07 · Leistungen</p><h2>Leistungen verwalten</h2><p class="muted">Die Änderungen werden in diesem Browser gespeichert.</p><form class="data-list" data-services-form>${data.services.map((service, index) => `<div class="data-row"><label class="field">Leistung<input name="name-${index}" value="${escapeHtml(service.name)}"></label><label class="field">Preis<input name="price-${index}" value="${escapeHtml(service.price)}"></label><label class="field">Dauer<input name="duration-${index}" value="${escapeHtml(service.duration)}"></label></div>`).join("")}<div class="data-row"><label class="field">Neue Leistung<input name="newName" placeholder="z. B. Klimaservice"></label><label class="field">Preis<input name="newPrice" placeholder="ab CHF 99.–"></label><label class="field">Dauer<input name="newDuration" placeholder="ca. 60 Min."></label></div><button class="button" type="submit">Leistungen speichern</button></form>`;
    } else if (view === "hours") {
      target.innerHTML = `<p class="eyebrow">W08 · Öffnungszeiten</p><h2>Öffnungszeiten</h2><p class="muted">Zeiten müssen gültig sein; das Ende muss nach dem Beginn liegen.</p><form class="hours-form" data-hours-form>${data.hours.map((item, index) => `<div class="hours-row"><strong>${escapeHtml(item.day)}</strong><input type="time" name="start-${index}" value="${escapeHtml(item.start)}" aria-label="${escapeHtml(item.day)} Beginn"><input type="time" name="end-${index}" value="${escapeHtml(item.end)}" aria-label="${escapeHtml(item.day)} Ende"><label><input type="checkbox" name="closed-${index}" ${item.closed ? "checked" : ""}> Geschlossen</label></div><small class="field-error" data-error="hours-${index}"></small>`).join("")}<button class="button" type="submit">Öffnungszeiten speichern</button></form>`;
    } else if (view === "notifications") {
      target.innerHTML = `<p class="eyebrow">W09 · Benachrichtigungen</p><div class="panel-heading"><div><h2>Benachrichtigungen</h2><p>Systemmeldungen dieser lokalen Demo.</p></div>${data.notifications.some(item => !item.read) ? '<button class="small-button" data-staff-action="read-all">Alle als gelesen markieren</button>' : ""}</div>${data.notifications.length ? `<div class="data-list">${data.notifications.map(item => `<article class="data-row"><div><strong>${escapeHtml(item.message)}</strong><p>${escapeHtml(new Date(item.date).toLocaleString("de-CH"))}${item.read ? " · Gelesen" : " · Neu"}</p></div>${!item.read ? `<button class="small-button" data-staff-action="read-notification" data-id="${escapeHtml(item.id)}">Gelesen</button>` : ""}</article>`).join("")}</div>` : '<div class="empty-state"><h3>Keine Benachrichtigungen</h3><p>Neue Terminanfragen werden hier angezeigt.</p></div>'}`;
    } else if (view === "statistics") {
      const counts = data.services.map(service => ({ name: service.name, count: data.bookings.filter(item => item.service === service.name).length }));
      const max = Math.max(1, ...counts.map(item => item.count));
      target.innerHTML = `<p class="eyebrow">W10 · Statistik</p><h2>Übersicht</h2><div class="staff-stats"><div class="stat-card"><strong>${data.bookings.length}</strong><span>Buchungen insgesamt</span></div><div class="stat-card"><strong>${data.bookings.filter(item => item.status === "Abgeschlossen").length}</strong><span>Abgeschlossen</span></div><div class="stat-card"><strong>${data.bookings.filter(item => item.status === "Offen").length}</strong><span>Noch offen</span></div></div><h3>Termine nach Leistung</h3><div class="chart-bars">${counts.map(item => `<div class="chart-row"><span>${escapeHtml(item.name)}</span><div class="chart-track" role="img" aria-label="${item.count} Buchungen"><div class="chart-fill" style="width:${(item.count / max) * 100}%"></div></div><strong>${item.count}</strong></div>`).join("")}</div><p class="muted">Die Statistik basiert ausschliesslich auf lokalen Demodaten.</p>`;
    } else if (view === "account") {
      target.innerHTML = `<p class="eyebrow">W14 · Werkstattkonto</p><h2>Konto &amp; Einstellungen</h2><form class="staff-form" data-staff-account><label class="field">Anzeigename<input name="name" value="${escapeHtml(data.staff.name || "")}"></label><label class="field">E-Mail<input name="email" type="email" value="${escapeHtml(data.staff.email || "")}"></label><div class="field-wide"><button class="button" type="submit">Konto speichern</button></div></form><p class="staff-note">Demo-Anmeldung: Es findet keine echte Authentifizierung statt.</p>`;
    } else if (view === "help") {
      target.innerHTML = `<p class="eyebrow">W15 · Hilfe</p><h2>Hilfe &amp; Kontakt</h2><div class="data-list"><article class="data-row"><div><strong>Fragen zur Werkstattverwaltung?</strong><p>Unser Team hilft Ihnen gerne weiter.</p></div><a class="button button-secondary" href="tel:+41441234567">044 123 45 67</a></article><article class="data-row"><div><strong>Demo-Hinweis</strong><p>Änderungen werden lokal im Browser gespeichert. Es werden keine E-Mails versendet.</p></div></article><article class="data-row"><div><strong>Termin ablehnen</strong><p>Eine Ablehnung wird erst nach Bestätigung gespeichert. Danach wird eine simulierte Kundenbenachrichtigung vorgemerkt.</p></div></article></div>`;
    }
    target.dataset.currentView = view;
  }

  function findBooking(recordId) {
    return data.bookings.find(item => item.id === recordId);
  }

  function handlePortalClick(event) {
    const close = event.target.closest("[data-close-modal]");
    if (close) return closeModal(close);
    const staffLink = event.target.closest("[data-staff-view-link]");
    if (staffLink) return renderStaffView(staffLink.dataset.staffViewLink);
    const action = event.target.closest("[data-staff-action]");
    if (action) {
      const item = findBooking(action.dataset.id);
      if (action.dataset.staffAction === "new") return showNewAppointmentModal();
      if (action.dataset.staffAction === "detail" && item) return renderStaffView("detail", { id: item.id });
      if (action.dataset.staffAction === "edit" && item) return renderStaffView("edit", { id: item.id });
      if (action.dataset.staffAction === "reject" && item) return confirmReject(item);
      if (action.dataset.staffAction === "complete" && item) return confirmComplete(item);
      if (action.dataset.staffAction === "read-notification") {
        const notification = data.notifications.find(record => record.id === action.dataset.id);
        if (notification) notification.read = true;
        saveData();
        return renderStaffView("notifications");
      }
      if (action.dataset.staffAction === "read-all") {
        data.notifications.forEach(notification => { notification.read = true; });
        saveData();
        return renderStaffView("notifications");
      }
    }
    const detailButton = event.target.closest("[data-customer-detail]");
    if (detailButton) {
      const item = findBooking(detailButton.dataset.customerDetail);
      if (item) showCustomerDetail(item);
      return;
    }
    const cancelButton = event.target.closest("[data-customer-cancel]");
    if (cancelButton) {
      const item = findBooking(cancelButton.dataset.customerCancel);
      if (item) confirmCustomerCancel(item);
    }
  }

  function confirmReject(item) {
    setModal(`<p class="eyebrow">W12 · Termin ablehnen</p><h2>Termin wirklich ablehnen?</h2><p>Der Termin von ${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)} wird auf «Abgelehnt» gesetzt. Erst danach wird eine simulierte Benachrichtigung vorgemerkt. Es wurde noch keine Nachricht versendet.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Abbrechen</button><button type="button" class="button" data-confirm-reject="${escapeHtml(item.id)}">Termin ablehnen</button></div>`);
  }

  function confirmComplete(item) {
    setModal(`<p class="eyebrow">W13 · Termin abschliessen</p><h2>Termin abschliessen?</h2><p>${escapeHtml(item.service)} für ${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)} wird als abgeschlossen markiert.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Abbrechen</button><button type="button" class="button" data-confirm-complete="${escapeHtml(item.id)}">Abschliessen</button></div>`);
  }

  function confirmCustomerCancel(item) {
    setModal(`<p class="eyebrow">Termin verwalten</p><h2>Termin absagen?</h2><p>${escapeHtml(item.service)} am ${escapeHtml(formatDate(item.date))} um ${escapeHtml(item.time)} Uhr. In der Demo wird die Anfrage lokal als abgelehnt markiert; es wird keine E-Mail versendet.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Zurück</button><button type="button" class="button" data-confirm-cancel="${escapeHtml(item.id)}">Absage bestätigen</button></div>`);
  }

  function showCustomerDetail(item) {
    const panel = $("[data-customer-panel='appointment-detail']");
    if (!panel) return;
    $("[data-appointment-detail]", panel).innerHTML = `<p class="eyebrow">K08 · Termindetails</p><button class="small-button" type="button" data-customer-view="appointments">← Zurück zu Terminen</button><h2>${escapeHtml(item.service)}</h2><div class="detail-grid"><div class="detail-item"><span>Termin</span><strong>${escapeHtml(formatDate(item.date))} · ${escapeHtml(item.time)} Uhr</strong></div><div class="detail-item"><span>Status</span><strong>${statusPill(item.status || "Offen")}</strong></div><div class="detail-item"><span>Fahrzeug</span><strong>${escapeHtml(item.vehicle)} · ${escapeHtml(item.plate)}</strong></div><div class="detail-item"><span>Kontakt</span><strong>${escapeHtml(item.email)} · ${escapeHtml(item.phone)}</strong></div><div class="detail-item"><span>Bemerkung</span><strong>${escapeHtml(item.note || "Keine Bemerkung")}</strong></div></div>`;
    $$("[data-customer-panel]").forEach(itemPanel => itemPanel.classList.toggle("is-visible", itemPanel === panel));
  }

  function showNewAppointmentModal() {
    setModal(`<p class="eyebrow">W11 · Neuer Termin</p><h2>Termin erfassen</h2><form class="staff-form" data-new-booking novalidate><label class="field">Vorname<input name="firstName" required></label><label class="field">Nachname<input name="lastName" required></label><label class="field">E-Mail<input name="email" type="email" required></label><label class="field">Telefon<input name="phone" type="tel"></label><label class="field">Leistung<select name="service">${data.services.map(service => `<option>${escapeHtml(service.name)}</option>`).join("")}</select></label><label class="field">Fahrzeug<input name="vehicle" placeholder="VW Golf"></label><label class="field">Kontrollschild<input name="plate" placeholder="ZH 123 456"></label><label class="field">Datum<input name="date" type="date" value="${localDateString(new Date())}"><small class="field-error" data-error="date"></small></label><label class="field">Startzeit<input name="startTime" type="time" value="09:00"><small class="field-error" data-error="startTime"></small></label><label class="field">Endzeit<input name="endTime" type="time" value="10:00"><small class="field-error" data-error="endTime"></small></label><div class="field-wide detail-actions"><button class="button button-secondary" type="button" data-close-modal>Abbrechen</button><button class="button" type="submit">Termin speichern</button></div></form>`);
  }

  function validateWorkshopSchedule(form) {
    let valid = true;
    const date = $("[name='date']", form);
    const start = $("[name='startTime']", form);
    const end = $("[name='endTime']", form);
    const setError = (name, message) => {
      const field = $(`[name="${name}"]`, form);
      const error = $(`[data-error="${name}"]`, form);
      if (error) error.textContent = message;
      if (message) {
        field?.setAttribute("aria-invalid", "true");
        valid = false;
      } else field?.removeAttribute("aria-invalid");
    };
    setError("date", !date.value ? "Bitte wählen Sie ein Datum." : date.value < localDateString(new Date()) ? "Das Datum darf nicht in der Vergangenheit liegen." : "");
    setError("startTime", !/^\d{2}:\d{2}$/.test(start.value) ? "Bitte geben Sie eine gültige Startzeit im Format HH:MM ein." : "");
    setError("endTime", !/^\d{2}:\d{2}$/.test(end.value) ? "Bitte geben Sie eine gültige Endzeit im Format HH:MM ein." : start.value && end.value && end.value <= start.value ? "Die Endzeit muss nach der Startzeit liegen." : "");
    return valid;
  }

  function handlePortalSubmit(event) {
    const form = event.target;
    if (form.matches("[data-filter-form]")) {
      event.preventDefault();
      renderStaffView("appointments", { text: $("[name='query']", form).value, status: $("[name='status']", form).value });
    } else if (form.matches("[data-edit-booking]")) {
      event.preventDefault();
      if (!validateWorkshopSchedule(form)) {
        $("[aria-invalid='true']", form)?.focus();
        return;
      }
      const item = findBooking(form.dataset.editBooking);
      if (!item) return;
      item.date = $("[name='date']", form).value;
      item.time = $("[name='startTime']", form).value;
      item.startTime = item.time;
      item.endTime = $("[name='endTime']", form).value;
      item.status = $("[name='status']", form).value;
      saveData();
      showToast("Termin wurde aktualisiert.");
      renderStaffView("detail", { id: item.id });
    } else if (form.matches("[data-new-booking]")) {
      event.preventDefault();
      if (!validateWorkshopSchedule(form)) {
        $("[aria-invalid='true']", form)?.focus();
        return;
      }
      const values = Object.fromEntries(new FormData(form).entries());
      const item = {
        id: id(), ...values, mileage: "", note: "", fileName: "",
        status: "Offen", createdAt: new Date().toISOString(), time: values.startTime
      };
      data.bookings.unshift(item);
      addNotification(`Neuer Werkstatttermin erfasst: ${item.firstName} ${item.lastName}`, item.id);
      saveData();
      closeModal(form);
      showToast("Neuer Termin wurde gespeichert.");
      renderStaffView("appointments");
    } else if (form.matches("[data-hours-form]")) {
      event.preventDefault();
      let valid = true;
      data.hours.forEach((item, index) => {
        const closed = $(`[name="closed-${index}"]`, form).checked;
        const start = $(`[name="start-${index}"]`, form).value;
        const end = $(`[name="end-${index}"]`, form).value;
        const error = $(`[data-error="hours-${index}"]`, form);
        const badTime = !closed && (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end));
        const badOrder = !closed && start && end && end <= start;
        if (error) error.textContent = badTime ? "Bitte geben Sie gültige Zeiten im Format HH:MM ein." : badOrder ? "Die Endzeit muss nach der Startzeit liegen." : "";
        if (badTime || badOrder) valid = false;
        data.hours[index] = { ...item, closed, start, end };
      });
      if (!valid) return;
      saveData();
      showToast("Öffnungszeiten wurden gespeichert.");
    } else if (form.matches("[data-services-form]")) {
      event.preventDefault();
      const formData = new FormData(form);
      const services = data.services.map((service, index) => ({
        name: String(formData.get(`name-${index}`)).trim(),
        price: String(formData.get(`price-${index}`)).trim(),
        duration: String(formData.get(`duration-${index}`)).trim()
      }));
      if (services.some(service => !service.name || !service.price || !service.duration)) return showToast("Bitte füllen Sie alle Angaben zu den Leistungen aus.", "error");
      const newName = String(formData.get("newName") || "").trim();
      const newPrice = String(formData.get("newPrice") || "").trim();
      const newDuration = String(formData.get("newDuration") || "").trim();
      if (newName || newPrice || newDuration) {
        if (!newName || !newPrice || !newDuration) return showToast("Bitte ergänzen Sie Name, Preis und Dauer der neuen Leistung.", "error");
        services.push({ name: newName, price: newPrice, duration: newDuration });
      }
      data.services = services;
      saveData();
      showToast("Leistungen wurden gespeichert.");
      renderStaffView("services");
    } else if (form.matches("[data-staff-account]")) {
      event.preventDefault();
      const email = $("[name='email']", form).value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showToast("Bitte geben Sie eine gültige E-Mail-Adresse ein.", "error");
      data.staff = { name: $("[name='name']", form).value.trim(), email };
      saveData();
      showToast("Werkstattkonto wurde gespeichert.");
      renderStaffView("account");
    } else if (form.matches("[data-profile-form]")) {
      event.preventDefault();
      const formData = new FormData(form);
      const password = String(formData.get("password") || "");
      if (password && password.length < 8) {
        $("[data-error='password']", form).textContent = "Das Passwort muss mindestens 8 Zeichen lang sein.";
        $("[name='password']", form).focus();
        return;
      }
      const email = String(formData.get("email") || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showToast("Bitte geben Sie eine gültige E-Mail-Adresse ein.", "error");
      const previousEmail = data.session?.email || data.profile?.email || email;
      const duplicate = data.users.some(user => user.email === email && user.email !== previousEmail);
      if (duplicate) return showToast("Für diese E-Mail-Adresse besteht bereits ein Konto.", "error");
      data.profile = {
        ...data.profile,
        firstName: String(formData.get("firstName") || "").trim(),
        lastName: String(formData.get("lastName") || "").trim(),
        email,
        phone: String(formData.get("phone") || "").trim(),
        notifications: formData.get("notifications") === "on",
        ...(password ? { passwordUpdatedAt: new Date().toISOString() } : {})
      };
      const user = data.users.find(record => record.email === previousEmail);
      if (user) user.email = email;
      if (data.session?.role === "customer") data.session.email = email;
      data.bookings.filter(item => item.email === previousEmail).forEach(item => { item.email = email; });
      saveData();
      showToast(password ? "Profil gespeichert. Die Passwortänderung wurde in der Demo vorgemerkt." : "Ihr Profil wurde gespeichert.");
    }
  }

  document.addEventListener("click", event => {
    const reject = event.target.closest("[data-confirm-reject]");
    if (reject) {
      const item = findBooking(reject.dataset.confirmReject);
      if (!item) return;
      item.status = "Abgelehnt";
      addNotification(`Termin abgelehnt: ${item.firstName} ${item.lastName}. Kundenbenachrichtigung vorgemerkt (Demo).`, item.id);
      saveData();
      closeModal(reject);
      showToast("Termin abgelehnt. Die Benachrichtigung ist in der Demo vorgemerkt.");
      renderStaffView("detail", { id: item.id });
      return;
    }
    const complete = event.target.closest("[data-confirm-complete]");
    if (complete) {
      const item = findBooking(complete.dataset.confirmComplete);
      if (!item) return;
      item.status = "Abgeschlossen";
      addNotification(`Termin abgeschlossen: ${item.firstName} ${item.lastName}`, item.id);
      saveData();
      closeModal(complete);
      showToast("Termin wurde abgeschlossen.");
      renderStaffView("detail", { id: item.id });
      return;
    }
    const cancel = event.target.closest("[data-confirm-cancel]");
    if (cancel) {
      const item = findBooking(cancel.dataset.confirmCancel);
      if (!item) return;
      item.status = "Abgelehnt";
      addNotification(`Kundenabsage eingegangen: ${item.firstName} ${item.lastName}`, item.id);
      saveData();
      closeModal(cancel);
      showToast("Ihre Absage wurde lokal gespeichert.");
      renderCustomerAppointments();
    }
  });

  if (page === "home") initHome();
  if (page === "booking") initBooking();
  if (page === "login") initLogin();
  if (page === "portal") initPortal();
})();
