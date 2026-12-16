(() => {
  "use strict";

  const STORAGE_KEY = "onlycars-demo-v1";
  const A11Y_KEY = "onlycars-a11y-v1";
  const DEFAULT_SERVICES = [
    { name: "Ölwechsel", price: "ab CHF 89.–", duration: "ca. 45 Min." },
    { name: "Reifenwechsel", price: "ab CHF 60.–", duration: "ca. 30 Min." },
    { name: "Reparatur", price: "nach Aufwand", duration: "nach Absprache" },
  ];
  const DEFAULT_HOURS = [
    { day: "Montag", closed: false, start: "08:00", end: "18:00" },
    { day: "Dienstag", closed: false, start: "08:00", end: "18:00" },
    { day: "Mittwoch", closed: false, start: "08:00", end: "18:00" },
    { day: "Donnerstag", closed: false, start: "08:00", end: "18:00" },
    { day: "Freitag", closed: false, start: "08:00", end: "18:00" },
    { day: "Samstag", closed: true, start: "09:00", end: "13:00" },
    { day: "Sonntag", closed: true, start: "09:00", end: "13:00" },
  ];
  function nextWorkdayString(offsetDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    let added = 0;
    while (added < offsetDays) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) added += 1;
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function createInitialData() {
    const day1 = nextWorkdayString(1);
    const day2 = nextWorkdayString(2);
    const day3 = nextWorkdayString(4);
    return {
      bookings: [
        {
          id: "demo-marko-1",
          service: "Ölwechsel",
          date: day1,
          time: "09:00",
          startTime: "09:00",
          endTime: "09:45",
          vehicle: "Audi A6",
          plate: "ZH 412 890",
          mileage: "84 500",
          insurance: "",
          firstName: "Marko",
          lastName: "Lück",
          email: "marko.lueck@beispiel.ch",
          phone: "079 412 34 56",
          note: "Bitte kurz melden, falls Filter gewechselt werden muss.",
          symptoms: [],
          replacementCar: false,
          fileName: "",
          status: "Offen",
          createdAt: new Date().toISOString(),
        },
        {
          id: "demo-luca-2",
          service: "Reifenwechsel",
          date: day2,
          time: "10:30",
          startTime: "10:30",
          endTime: "11:00",
          vehicle: "VW Golf",
          plate: "ZH 123 456",
          mileage: "62 000",
          insurance: "",
          firstName: "Luca",
          lastName: "Meier",
          email: "luca.meier@beispiel.ch",
          phone: "078 555 12 34",
          note: "Winterräder sind im Kofferraum.",
          symptoms: [],
          replacementCar: false,
          fileName: "",
          status: "Bestätigt",
          createdAt: new Date().toISOString(),
        },
        {
          id: "demo-margrit-3",
          service: "Reparatur",
          date: day3,
          time: "14:30",
          startTime: "14:30",
          endTime: "15:30",
          vehicle: "Toyota Yaris",
          plate: "ZH 884 210",
          mileage: "48 200",
          insurance: "",
          firstName: "Margrit",
          lastName: "Keller",
          email: "margrit.keller@beispiel.ch",
          phone: "044 321 65 40",
          note: "Klopft leicht vorne rechts beim Abbiegen.",
          symptoms: ["Komisches Geräusch"],
          replacementCar: true,
          fileName: "",
          status: "Offen",
          createdAt: new Date().toISOString(),
        },
      ],
      users: [{ email: "luca.meier@beispiel.ch" }],
      profile: {
        firstName: "Luca",
        lastName: "Meier",
        email: "luca.meier@beispiel.ch",
        phone: "078 555 12 34",
        notifications: true,
      },
      session: null,
      services: structuredClone(DEFAULT_SERVICES),
      hours: structuredClone(DEFAULT_HOURS),
      closedDates: [],
      notifications: [
        {
          id: "demo-notif-1",
          message: "Neue Terminanfrage: Marko Lück · Ölwechsel (09:00 Uhr)",
          bookingId: "demo-marko-1",
          date: new Date().toISOString(),
          read: false,
        },
        {
          id: "demo-notif-2",
          message:
            "Neue Terminanfrage: Margrit Keller · Reparatur (Ersatzfahrzeug angefragt)",
          bookingId: "demo-margrit-3",
          date: new Date().toISOString(),
          read: false,
        },
      ],
      staff: { name: "Daniel Berisha", email: "daniel.berisha@onlycars.ch" },
    };
  }
  const DEFAULT_DATA = createInitialData();
  const data = loadData();
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const page = document.body.dataset.page;

  function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return structuredClone(DEFAULT_DATA);
    try {
      const parsed = JSON.parse(stored);
      return {
        ...structuredClone(DEFAULT_DATA),
        ...parsed,
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        users: Array.isArray(parsed.users)
          ? parsed.users.map((user) => ({ email: user.email }))
          : [],
        services: Array.isArray(parsed.services)
          ? parsed.services
          : structuredClone(DEFAULT_SERVICES),
        hours: Array.isArray(parsed.hours)
          ? parsed.hours
          : structuredClone(DEFAULT_HOURS),
        closedDates: Array.isArray(parsed.closedDates)
          ? parsed.closedDates
          : [],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : [],
        staff: parsed.staff || structuredClone(DEFAULT_DATA.staff),
      };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  // Einzelne Tage geschlossen (z. B. Feiertag, Hochzeit), unabhängig von den Wochen-Öffnungszeiten
  function closedDateEntry(dateKey) {
    return (data.closedDates || []).find((entry) => entry.date === dateKey);
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("OnlyCars could not save data to localStorage.", error);
      showToast(
        "Daten konnten in diesem Browser nicht gespeichert werden. Bitte prüfen Sie den verfügbaren Speicher.",
        "error",
      );
      return false;
    }
  }

  function escapeHtml(value = "") {
    return String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  }

  function id() {
    return (
      globalThis.crypto?.randomUUID?.() ||
      `oc-${Date.now()}-${Math.random().toString(16).slice(2)}`
    );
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

  function formatDate(
    value,
    options = {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ) {
    const date = parseLocalDate(value);
    return date
      ? new Intl.DateTimeFormat("de-CH", options).format(date)
      : "Noch nicht gewählt";
  }

  // M4: Toasts bleiben länger sichtbar (Erfolg 6 s, Fehler 10 s), pausieren bei Hover/Fokus
  // und lassen sich manuell schliessen (WCAG 2.2.1 Timing Adjustable).
  function showToast(message, type = "success") {
    const region = $("#toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "is-error" : "is-success"}`;
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    const text = document.createElement("span");
    text.className = "toast-text";
    text.textContent = message;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "toast-close";
    close.setAttribute("aria-label", "Meldung schliessen");
    close.textContent = "×";
    toast.append(text, close);
    region.append(toast);
    const duration = type === "error" ? 10000 : 6000;
    let timer = window.setTimeout(() => toast.remove(), duration);
    const pause = () => window.clearTimeout(timer);
    const resume = () => {
      pause();
      timer = window.setTimeout(() => toast.remove(), duration / 2);
    };
    toast.addEventListener("mouseenter", pause);
    toast.addEventListener("focusin", pause);
    toast.addEventListener("mouseleave", resume);
    toast.addEventListener("focusout", resume);
    close.addEventListener("click", () => {
      pause();
      toast.remove();
    });
  }

  function addNotification(message, bookingId = null) {
    data.notifications.unshift({
      id: id(),
      message,
      bookingId,
      date: new Date().toISOString(),
      read: false,
    });
  }

  function serviceDetails(name) {
    return (
      data.services.find((service) => service.name === name) ||
      DEFAULT_SERVICES.find((service) => service.name === name) || {
        name: name || "Leistung",
        price: "auf Anfrage",
        duration: "nach Absprache",
      }
    );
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
    // E2/B1: Dialog nur dann über aria-labelledby benennen, wenn der Titel wirklich existiert.
    if (title) {
      title.id = "action-modal-title";
      modal.setAttribute("aria-labelledby", "action-modal-title");
    } else modal.removeAttribute("aria-labelledby");
    modal.showModal();
  }

  function closeModal(target) {
    const modal = target?.closest("dialog") || $("dialog[open]");
    if (modal) modal.close();
  }

  // ---------------------------------------------------------------------------
  // M4 · Release-Iteration: gemeinsame Formular- und Feedback-Bausteine
  // ---------------------------------------------------------------------------

  // Simulierter Ladezustand für Buttons in beiden Flows (Kunde & Werkstatt)
  // Simulierter Ladezustand für Aktionen ohne Server (Spinner, aria-busy, gesperrt).
  // M4: optionale Ansage pro Aktion; Abbrechen & Co. im selben Dialog/Formular sind während des Ladens gesperrt.
  function withSimulatedLoad(
    button,
    task,
    delay = 350,
    message = "Aktion wird ausgeführt. Bitte warten.",
  ) {
    if (button?.disabled || button?.getAttribute("aria-busy") === "true")
      return;
    const scope = button?.closest("dialog, form");
    const others = scope
      ? $$("button", scope).filter((node) => node !== button && !node.disabled)
      : [];
    if (button) {
      button.disabled = true;
      button.classList.add("is-loading");
      button.setAttribute("aria-busy", "true");
    }
    others.forEach((node) => {
      node.disabled = true;
    });
    announce(message);
    window.setTimeout(() => {
      try {
        task();
      } finally {
        if (button && button.isConnected) {
          button.disabled = false;
          button.classList.remove("is-loading");
          button.removeAttribute("aria-busy");
        }
        others.forEach((node) => {
          if (node.isConnected) node.disabled = false;
        });
      }
    }, delay);
  }

  // Unsichtbare Live-Region für Screenreader-Ansagen (Schrittwechsel, Slot-Auswahl …)
  function announce(message) {
    let region = $("#oc-live");
    if (!region) {
      region = document.createElement("div");
      region.id = "oc-live";
      region.className = "sr-only";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      document.body.append(region);
    }
    region.textContent = "";
    window.setTimeout(() => {
      region.textContent = message;
    }, 60);
  }

  // Verknüpft Hinweise, Zeichenzähler und Fehlermeldungen per aria-describedby mit dem Feld,
  // macht Pflichtfelder für Screenreader erkennbar und ersetzt role="alert" pro Feld durch
  // eine höfliche Live-Region (verhindert Mehrfach-Alarm bei mehreren Fehlern gleichzeitig).
  let fieldIdCounter = 0;
  function ensureId(element, prefix) {
    if (!element.id) {
      fieldIdCounter += 1;
      element.id = `${prefix}-${fieldIdCounter}`;
    }
    return element.id;
  }
  function enhanceFields(root = document) {
    $$("label.field, label.checkbox-field", root).forEach((label) => {
      const control = $("input:not([type='hidden']), textarea, select", label);
      if (!control || control.dataset.enhanced === "true") return;
      const describedBy = [];
      $$(".field-hint, [data-note-count], .field-error", label).forEach(
        (node) => {
          if (node.classList.contains("field-error")) {
            node.removeAttribute("role");
            node.setAttribute("aria-live", "polite");
          }
          describedBy.push(ensureId(node, "oc-desc"));
        },
      );
      if (describedBy.length)
        control.setAttribute("aria-describedby", describedBy.join(" "));
      if (control.required) control.setAttribute("aria-required", "true");
      // Hinweise/Fehler liegen im <label>. Ohne Korrektur würden sie Teil des Feldnamens.
      // Der zugängliche Name wird daher aus dem sichtbaren Label-Text (ohne Hinweise) gebildet.
      if (
        !control.hasAttribute("aria-label") &&
        !control.hasAttribute("aria-labelledby")
      )
        control.setAttribute("aria-label", fieldLabelText(control));
      control.dataset.enhanced = "true";
    });
  }
  function initFieldEnhancer() {
    enhanceFields();
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        enhanceFields();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Setzt/entfernt Fehlerzustand eines Feldes in beliebigen Formularen (Profil, Werkstatt …)
  function setFieldError(form, name, message) {
    const input = $(`[name="${name}"]`, form);
    let error = $(`[data-error="${name}"]`, form);
    if (!error && input) {
      error = document.createElement("small");
      error.className = "field-error";
      error.dataset.error = name;
      error.setAttribute("aria-live", "polite");
      (input.closest("label") || input.parentElement).append(error);
      const ids = new Set(
        (input.getAttribute("aria-describedby") || "")
          .split(" ")
          .filter(Boolean),
      );
      ids.add(ensureId(error, "oc-desc"));
      input.setAttribute("aria-describedby", [...ids].join(" "));
    }
    if (error) error.textContent = message;
    if (!input) return Boolean(message);
    input.classList.remove("is-valid");
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    return Boolean(message);
  }

  // Inline-Statusmeldung unter einem Formular (Erfolg bleibt sichtbar, statt nur Toast)
  function setFormStatus(form, message, type = "success") {
    let status = $("[data-form-status]", form);
    if (!status) {
      status = document.createElement("p");
      status.dataset.formStatus = "";
      status.setAttribute("role", "status");
      form.append(status);
    }
    status.className = `form-status ${type === "error" ? "is-error" : "is-success"}`;
    status.textContent = message;
  }

  // Fehlerübersicht (Error Summary) oberhalb des Formulars mit Sprunglinks zu den Feldern
  function renderErrorSummary(container, items) {
    if (!container) return null;
    let summary = $(":scope > .error-summary", container);
    if (!items.length) {
      summary?.remove();
      return null;
    }
    if (!summary) {
      summary = document.createElement("div");
      summary.className = "error-summary";
      summary.setAttribute("role", "alert");
      summary.tabIndex = -1;
      container.prepend(summary);
    }
    const title =
      items.length === 1
        ? "Bitte prüfen Sie 1 Angabe:"
        : `Bitte prüfen Sie ${items.length} Angaben:`;
    summary.innerHTML = `<h3>${title}</h3><ul>${items.map((item) => `<li><a href="#${escapeHtml(item.id)}" data-error-link="${escapeHtml(item.id)}">${escapeHtml(item.label)}: ${escapeHtml(item.message)}</a></li>`).join("")}</ul>`;
    return summary;
  }
  function fieldLabelText(input) {
    const label = input?.closest("label");
    if (!label) return input?.name || "Feld";
    const clone = label.cloneNode(true);
    $$(
      "input, textarea, select, button, .field-hint, .field-error, .char-counter, .field-help, [aria-hidden='true']",
      clone,
    ).forEach((node) => node.remove());
    return (
      clone.textContent
        .replace(/\s+/g, " ")
        .replace(/[*:]/g, "")
        .replace(/\.+$/, "")
        .trim() || input.name
    );
  }
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-error-link]");
    if (!link) return;
    event.preventDefault();
    const target = document.getElementById(link.dataset.errorLink);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.focus({ preventScroll: true });
    setTimeout(() => target.focus({ preventScroll: true }), 0);
  });

  function initHome() {
    if (location.hash) {
      const target = $(location.hash);
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
    const cbForm = $("[data-callback-form]");
    if (cbForm) {
      cbForm.addEventListener("input", (event) => {
        const err = $(`[data-error="${event.target.name}"]`, cbForm);
        if (err) err.textContent = "";
        event.target.removeAttribute("aria-invalid");
      });
      cbForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const nameInput = $("[name='cbName']", cbForm);
        const phoneInput = $("[name='cbPhone']", cbForm);
        const nameVal = nameInput.value.trim();
        const phoneVal = phoneInput.value.trim();
        let valid = true;
        if (nameVal.length < 2) {
          $("[data-error='cbName']", cbForm).textContent =
            "Bitte geben Sie Ihren Namen ein.";
          nameInput.setAttribute("aria-invalid", "true");
          valid = false;
        }
        if ((phoneVal.match(/\d/g) || []).length < 10) {
          $("[data-error='cbPhone']", cbForm).textContent =
            "Bitte geben Sie eine gültige Telefonnummer ein (mind. 10 Ziffern).";
          phoneInput.setAttribute("aria-invalid", "true");
          valid = false;
        }
        if (!valid) {
          $("[data-form-status]", cbForm)?.remove();
          $("[aria-invalid='true']", cbForm)?.focus();
          return;
        }
        $("[data-form-status]", cbForm)?.remove();
        const cbSubmit = event.submitter || $("button[type='submit']", cbForm);
        withSimulatedLoad(
          cbSubmit,
          () => {
            addNotification(`Rückruf gewünscht: ${nameVal} · Tel. ${phoneVal}`);
            saveData();
            cbForm.reset();
            $$(".is-valid", cbForm).forEach((node) =>
              node.classList.remove("is-valid"),
            );
            setFormStatus(
              cbForm,
              `Danke, ${nameVal}! Ihre Rückrufanfrage ist eingegangen. Wir melden uns während der Öffnungszeiten (Mo–Fr, 08:00–18:00 Uhr) unter ${phoneVal}. (Demo)`,
            );
          },
          undefined,
          "Ihre Rückrufanfrage wird gesendet. Bitte warten.",
        );
      });
    }
  }

  function initAccessibility() {
    const toggle = $("[data-a11y-toggle]");
    if (!toggle) return;
    const saved = (() => {
      try {
        return JSON.parse(localStorage.getItem(A11Y_KEY) || "{}");
      } catch {
        return {};
      }
    })();
    // M4: Ohne gespeicherte Wahl wird die Betriebssystem-Einstellung «Mehr Kontrast» übernommen.
    const prefersMoreContrast = window.matchMedia?.(
      "(prefers-contrast: more)",
    ).matches;
    const state = {
      fontSize: ["normal", "large", "xlarge"].includes(saved.fontSize)
        ? saved.fontSize
        : "normal",
      contrast:
        "contrast" in saved
          ? Boolean(saved.contrast)
          : Boolean(prefersMoreContrast),
      spacing: Boolean(saved.spacing),
      readAloud: false,
    };
    const panel = document.createElement("div");
    panel.id = "a11y-panel";
    panel.className = "a11y-panel";
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Lesehilfe-Einstellungen");
    panel.innerHTML = `
      <h2>Lesehilfe</h2>
      <div class="a11y-group">
        <span class="a11y-label">Schriftgrösse</span>
        <div class="a11y-seg" role="group" aria-label="Schriftgrösse wählen">
          <button type="button" data-font-btn="normal" aria-pressed="${state.fontSize === "normal"}">A</button>
          <button type="button" data-font-btn="large" aria-pressed="${state.fontSize === "large"}" style="font-size:1.12rem">A+</button>
          <button type="button" data-font-btn="xlarge" aria-pressed="${state.fontSize === "xlarge"}" style="font-size:1.28rem">A++</button>
        </div>
      </div>
      <div class="a11y-group">
        <label class="a11y-check"><input type="checkbox" data-contrast-toggle ${state.contrast ? "checked" : ""}><span>Hoher Kontrast</span></label>
        <label class="a11y-check"><input type="checkbox" data-spacing-toggle ${state.spacing ? "checked" : ""}><span>Mehr Abstand &amp; unterstrichene Links</span></label>
      </div>
      <div class="a11y-group">
        <button type="button" class="button button-secondary button-small a11y-read-btn" data-read-toggle aria-pressed="false">Vorlesen einschalten</button>
        <p class="a11y-hint">Tippen oder fokussieren Sie einen Text, um ihn vorlesen zu lassen.</p>
      </div>
    `;
    toggle.parentElement.append(panel);

    function applyA11y() {
      if (state.fontSize === "normal")
        delete document.documentElement.dataset.fontSize;
      else document.documentElement.dataset.fontSize = state.fontSize;
      if (state.contrast) document.documentElement.dataset.contrast = "high";
      else delete document.documentElement.dataset.contrast;
      if (state.spacing) document.documentElement.dataset.spacing = "wide";
      else delete document.documentElement.dataset.spacing;
      $$("[data-font-btn]", panel).forEach((btn) =>
        btn.setAttribute(
          "aria-pressed",
          String(btn.dataset.fontBtn === state.fontSize),
        ),
      );
      toggle.classList.toggle(
        "is-customized",
        state.fontSize !== "normal" || state.contrast || state.spacing,
      );
      try {
        localStorage.setItem(
          A11Y_KEY,
          JSON.stringify({
            fontSize: state.fontSize,
            contrast: state.contrast,
            spacing: state.spacing,
          }),
        );
      } catch {
        /* Speichern optional */
      }
    }

    let voices = [];
    function loadVoices() {
      voices = window.speechSynthesis?.getVoices?.() || [];
    }
    if ("speechSynthesis" in window) {
      loadVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    }
    function germanVoice() {
      if (!voices.length) loadVoices();
      const byLang = (prefix) =>
        voices.filter((v) =>
          (v.lang || "").replace("_", "-").toLowerCase().startsWith(prefix),
        );
      const pick = (list) => list.find((v) => v.localService) || list[0];
      return (
        pick(byLang("de-ch")) ||
        pick(byLang("de-de")) ||
        pick(byLang("de")) ||
        null
      );
    }

    function speakText(text) {
      if (!("speechSynthesis" in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.slice(0, 350));
        // Deutsche Stimme wählen: zuerst de-CH, sonst eine andere deutsche Stimme (de-DE, de-AT).
        // Ohne utter.voice nimmt Windows/Chrome sonst oft die Standardstimme (en-US).
        const voice = germanVoice();
        utter.lang = voice ? voice.lang : "de-DE";
        if (voice) utter.voice = voice;
        utter.rate = 0.95;
        window.speechSynthesis.speak(utter);
      } catch {
        /* ignore speech errors */
      }
    }

    const readSelector = "h1,h2,h3,p,a,button,label,li,th,td";
    function handleRead(targetEl) {
      if (
        !state.readAloud ||
        !targetEl ||
        targetEl.closest("#a11y-panel") ||
        targetEl.closest("[data-a11y-toggle]")
      )
        return;
      const el = targetEl.closest(readSelector);
      if (!el) return;
      $$(".rd-now").forEach((node) => node.classList.remove("rd-now"));
      el.classList.add("rd-now");
      const text = (el.getAttribute("aria-label") || el.innerText || "")
        .replace(/\s+/g, " ")
        .trim();
      if (text) speakText(text);
    }

    toggle.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (event) => {
      if (
        !panel.hidden &&
        !event.target.closest("#a11y-panel") &&
        !event.target.closest("[data-a11y-toggle]")
      ) {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
      if (state.readAloud) handleRead(event.target);
    });
    document.addEventListener("focusin", (event) => {
      if (state.readAloud) handleRead(event.target);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    panel.addEventListener("click", (event) => {
      const fontBtn = event.target.closest("[data-font-btn]");
      if (fontBtn) {
        state.fontSize = fontBtn.dataset.fontBtn;
        applyA11y();
        announce(`Schriftgrösse ${fontBtn.textContent} gewählt.`);
        return;
      }
      const readBtn = event.target.closest("[data-read-toggle]");
      if (readBtn) {
        if (!("speechSynthesis" in window)) {
          showToast(
            "Vorlesen wird von diesem Browser nicht unterstützt.",
            "error",
          );
          return;
        }
        state.readAloud = !state.readAloud;
        readBtn.setAttribute("aria-pressed", String(state.readAloud));
        readBtn.textContent = state.readAloud
          ? "Vorlesen ausschalten"
          : "Vorlesen einschalten";
        if (state.readAloud) {
          speakText(
            "Vorlesen ist eingeschaltet. Tippen Sie auf einen Text oder Knopf.",
          );
          showToast(
            germanVoice()
              ? "Vorlesen eingeschaltet."
              : "Vorlesen eingeschaltet. Auf diesem Gerät ist keine deutsche Stimme installiert – bitte in den Systemeinstellungen eine deutsche Sprachausgabe hinzufügen.",
          );
        } else {
          window.speechSynthesis.cancel();
          $$(".rd-now").forEach((node) => node.classList.remove("rd-now"));
          showToast("Vorlesen ausgeschaltet.");
        }
      }
    });
    $("[data-contrast-toggle]", panel)?.addEventListener("change", (event) => {
      state.contrast = event.target.checked;
      applyA11y();
      announce(
        state.contrast
          ? "Hoher Kontrast eingeschaltet."
          : "Hoher Kontrast ausgeschaltet.",
      );
    });
    $("[data-spacing-toggle]", panel)?.addEventListener("change", (event) => {
      state.spacing = event.target.checked;
      applyA11y();
      announce(
        state.spacing
          ? "Grössere Abstände eingeschaltet."
          : "Grössere Abstände ausgeschaltet.",
      );
    });
    applyA11y();
  }

  const booking = {
    service: "",
    symptoms: [],
    replacementCar: false,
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
    month: (() => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), 1);
    })(),
  };

  function getActiveBookingPanel() {
    return $(`[data-variant-panel="${booking.variant}"]`);
  }

  function setVariant(value) {
    if (booking.submitting) return;
    booking.variant = Number(value);
    $$(".variant-button").forEach((button) => {
      const active = Number(button.dataset.variant) === booking.variant;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $$("[data-variant-panel]").forEach((panel) =>
      panel.classList.toggle(
        "is-visible",
        Number(panel.dataset.variantPanel) === booking.variant,
      ),
    );
    updateBookingView();
    if (booking.variant === 1) setWizardStep(booking.step);
  }

  function syncBookingInputs(name, value, source) {
    booking[name] = value;
    if (
      name === "service" &&
      booking.date &&
      booking.time &&
      !availableTimes(booking.date).some(
        (slot) => slot.time === booking.time && slot.available,
      )
    ) {
      booking.time = "";
    }
    $$(
      `#booking-form [name="${name}"], #booking-form [data-state-name="${name}"]`,
    ).forEach((input) => {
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
    const firstWeekday =
      (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
    const daysInMonth = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    const today = localDateString(new Date());
    const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
    const currentMonthStart = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1,
    );
    const prevDisabled = monthStart <= currentMonthStart;
    const weekdays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    let cells = weekdays
      .map(
        (day) =>
          `<div class="calendar-weekday" aria-hidden="true">${day}</div>`,
      )
      .join("");
    for (let blank = 0; blank < firstWeekday; blank += 1)
      cells += '<span class="calendar-blank" aria-hidden="true"></span>';
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(month.getFullYear(), month.getMonth(), day, 12);
      const dateKey = localDateString(date);
      const weekday = (date.getDay() + 6) % 7;
      const isClosedDay =
        date.getDay() === 0 ||
        Boolean(data.hours[weekday]?.closed) ||
        Boolean(closedDateEntry(dateKey));
      const disabled = dateKey < today || isClosedDay;
      const selected = dateKey === booking.date;
      const isToday = dateKey === today;
      const dayName = formatDate(dateKey, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const isFull =
        !disabled && !availableTimes(dateKey).some((slot) => slot.available);
      const closedLabel = isClosedDay
        ? ", geschlossen"
        : dateKey < today
          ? ", vergangen"
          : isFull
            ? ", ausgebucht"
            : "";
      cells += `<button type="button" class="calendar-day ${selected ? "is-selected" : ""} ${isToday ? "is-today" : ""} ${isFull ? "is-full" : ""}" data-calendar-date="${dateKey}" aria-label="${isToday ? "Heute, " : ""}${escapeHtml(dayName)}${closedLabel}" aria-pressed="${selected}" ${isToday ? 'aria-current="date"' : ""} ${disabled ? "disabled" : ""}>${day}</button>`;
    }
    const monthName = new Intl.DateTimeFormat("de-CH", {
      month: "long",
      year: "numeric",
    }).format(month);
    const headingId = `cal-title-${group}`;
    container.setAttribute("role", "group");
    container.setAttribute("aria-labelledby", headingId);
    container.innerHTML = `<div class="calendar-header"><h3 id="${headingId}">Datum wählen: ${escapeHtml(monthName)}</h3><div class="calendar-nav"><button type="button" class="icon-button" data-month-change="-1" aria-label="Vorheriger Monat" ${prevDisabled ? "disabled" : ""}>‹</button><button type="button" class="icon-button" data-month-change="1" aria-label="Nächster Monat">›</button></div></div><div class="calendar-grid">${cells}</div><p class="calendar-legend"><span class="legend-item"><span class="legend-swatch is-today" aria-hidden="true"></span>Heute</span><span class="legend-item"><span class="legend-swatch is-free" aria-hidden="true"></span>Freie Zeiten</span><span class="legend-item"><span class="legend-swatch is-full" aria-hidden="true"></span>Ausgebucht</span><span class="legend-item"><span class="legend-swatch is-closed" aria-hidden="true"></span>Geschlossen / vergangen</span></p><p class="calendar-tip">Tipp: Mit den Pfeiltasten durch die Tage blättern.</p>`;
  }

  function availableTimes(dateKey) {
    if (!dateKey) return [];
    const date = parseLocalDate(dateKey);
    if (
      !date ||
      date.getDay() === 0 ||
      dateKey < localDateString(new Date()) ||
      closedDateEntry(dateKey) ||
      date.getDate() % 11 === 0
    )
      return [];
    const weekday = (date.getDay() + 6) % 7;
    const hours = data.hours[weekday];
    if (
      !hours ||
      hours.closed ||
      !/^\d{2}:\d{2}$/.test(hours.start) ||
      !/^\d{2}:\d{2}$/.test(hours.end)
    )
      return [];
    const toMinutes = (value) => {
      const [hour, minute] = value.split(":").map(Number);
      return hour * 60 + minute;
    };
    const opening = toMinutes(hours.start);
    const closing = toMinutes(hours.end);
    const allTimes = ["08:00", "09:00", "10:30", "13:00", "14:30", "16:00"];
    return allTimes
      .filter(
        (time) =>
          toMinutes(time) >= opening &&
          toMinutes(time) + serviceMinutes(booking.service) <= closing,
      )
      .map((time, index) => {
        const now = new Date();
        const past =
          dateKey === localDateString(now) &&
          toMinutes(time) <= now.getHours() * 60 + now.getMinutes();
        return {
          time,
          past,
          available: !past && (date.getDate() + index) % 4 !== 0,
        };
      });
  }

  function renderSlots(group) {
    const container = $(`[data-slots="${group}"]`);
    if (!container) return;
    container.setAttribute("role", "group");
    container.setAttribute("aria-label", "Uhrzeit wählen");
    if (!booking.date) {
      container.innerHTML =
        '<div class="empty-state"><p>Bitte wählen Sie zuerst einen verfügbaren Tag.</p></div>';
      return;
    }
    const times = availableTimes(booking.date);
    if (!times.some((slot) => slot.available)) {
      container.innerHTML = `<div class="empty-state"><p>An diesem Tag sind keine Termine mehr frei.</p><button class="small-button" type="button" data-next-free>Nächsten freien Tag wählen</button></div>`;
      return;
    }
    container.innerHTML = times
      .map(
        (slot) =>
          `<button type="button" class="slot-button ${booking.time === slot.time ? "is-selected" : ""}" data-slot-time="${slot.time}" aria-pressed="${booking.time === slot.time}" aria-label="${slot.time} Uhr, ${slot.available ? (booking.time === slot.time ? "ausgewählt" : "frei") : slot.past ? "vorbei" : "belegt"}" ${slot.available ? "" : "disabled"}>${booking.time === slot.time ? '<span aria-hidden="true">✓ </span>' : ""}${slot.time}${slot.available ? (booking.time === slot.time ? " · Gewählt" : " · Frei") : slot.past ? " · Vorbei" : " · Belegt"}</button>`,
      )
      .join("");
  }

  function renderServiceChoices() {
    const icons = [
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7s-6 6.6-6 11.3a6 6 0 0 0 12 0c0-4.7-6-11.3-6-11.3z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/><path d="M19 3v3M17.5 4.5h3"/></svg>',
    ];
    $$(".service-select-grid").forEach((grid) => {
      const variant =
        grid.closest("[data-variant-panel]")?.dataset.variantPanel || "1";
      grid.setAttribute("role", "radiogroup");
      grid.setAttribute("aria-label", "Leistung wählen (Pflichtangabe)");
      grid.setAttribute("aria-required", "true");
      let groupError = grid.nextElementSibling?.matches?.(
        "[data-group-error='service']",
      )
        ? grid.nextElementSibling
        : null;
      if (!groupError) {
        groupError = document.createElement("p");
        groupError.className = "group-error";
        groupError.dataset.groupError = "service";
        groupError.setAttribute("aria-live", "polite");
        grid.after(groupError);
      }
      grid.setAttribute("aria-describedby", ensureId(groupError, "oc-group"));
      grid.innerHTML = data.services
        .map(
          (service, index) =>
            `<label class="service-choice card"><input type="radio" name="service-${variant}" data-state-name="service" value="${escapeHtml(service.name)}"><span class="choice-check" aria-hidden="true">✓</span><span class="service-icon" aria-hidden="true">${icons[index % icons.length]}</span><strong>${escapeHtml(service.name)}</strong><span>${escapeHtml(service.price)}${service.duration ? ` · ${escapeHtml(service.duration)}` : ""}</span></label>`,
        )
        .join("");
    });
  }

  function renderSummary(name) {
    const container = $(`[data-summary="${name}"]`);
    if (!container) return;
    const service = serviceDetails(booking.service);
    const fullName = [booking.firstName, booking.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();
    const rows = [
      ["Leistung", booking.service || "Noch nicht gewählt"],
      [
        "Datum",
        booking.date
          ? formatDate(booking.date, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "Noch nicht gewählt",
      ],
      ["Zeit", booking.time || "Noch nicht gewählt"],
      ["Fahrzeug", booking.vehicle || "Noch nicht eingetragen"],
      ["Kontrollschild", booking.plate || "Noch nicht eingetragen"],
      ["Ersatzfahrzeug", booking.replacementCar ? "Ja, angefragt" : "Nein"],
      ["Name", fullName || "Noch nicht eingetragen"],
      ["E-Mail", booking.email || "Noch nicht eingetragen"],
      ["Telefon", booking.phone || "Noch nicht eingetragen"],
      ["Preis", booking.service ? service.price : "Noch nicht gewählt"],
    ];
    if (booking.service === "Reparatur" && booking.symptoms.length)
      rows.splice(1, 0, ["Symptome", booking.symptoms.join(", ")]);
    if (booking.insurance.trim())
      rows.splice(rows.length - 1, 0, ["Versicherung", booking.insurance]);
    if (booking.note.trim())
      rows.splice(rows.length - 1, 0, ["Bemerkung", booking.note.trim()]);
    const markup = rows
      .map(
        ([label, value]) =>
          `<div class="summary-row"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`,
      )
      .join("");
    const editBar = `<div class="summary-edit-bar" aria-label="Angaben bearbeiten"><button type="button" class="small-button" data-jump-step="0">Leistung ändern</button><button type="button" class="small-button" data-jump-step="1">Termin ändern</button><button type="button" class="small-button" data-jump-step="2">Fahrzeug &amp; Kontakt ändern</button></div>`;
    container.innerHTML = `${editBar}<div class="review-rows">${markup}</div>`;
  }

  function renderBookingContext() {
    const bar = $("[data-booking-context]");
    if (!bar) return;
    const parts = [];
    if (booking.service)
      parts.push(
        `<span>Leistung: <strong>${escapeHtml(booking.service)}</strong></span>`,
      );
    const serviceDuration = data.services.find(
      (service) => service.name === booking.service,
    )?.duration;
    if (booking.service && serviceDuration)
      parts.push(
        `<span>Dauer: <strong>${escapeHtml(serviceDuration)}</strong></span>`,
      );
    if (booking.date)
      parts.push(
        `<span>Datum: <strong>${escapeHtml(formatDate(booking.date, { weekday: "short", day: "numeric", month: "short" }))}</strong></span>`,
      );
    if (booking.time)
      parts.push(
        `<span>Zeit: <strong>${escapeHtml(booking.time)} Uhr</strong></span>`,
      );
    bar.classList.toggle("is-hidden", !parts.length || booking.step === 3);
    bar.innerHTML = parts.join("");
  }

  function updateBookingView() {
    if (!$("#booking-form")) return;
    renderCalendarGroup("wizard");
    renderSlots("wizard");
    renderSummary("wizard");
    $$(".service-choice input[data-state-name='service']").forEach((input) => {
      input.checked = input.value === booking.service;
    });
    $$("[data-symptom-panel]").forEach((panel) =>
      panel.classList.toggle("is-hidden", booking.service !== "Reparatur"),
    );
    $$("#booking-form [name='symptoms']").forEach((box) => {
      box.checked = booking.symptoms.includes(box.value);
    });
    $$("[data-note-count]").forEach((counter) => {
      const len = booking.note.length;
      counter.textContent = `${len} / 500`;
      counter.classList.toggle("is-over", len > 500);
    });
    if (booking.service)
      $$("[data-group-error='service']").forEach((node) => {
        node.textContent = "";
      });
    if (booking.date && booking.time)
      $$("[data-group-error='slot']").forEach((node) => {
        node.textContent = "";
      });
    $$(".service-select-grid").forEach((grid) =>
      grid.classList.toggle(
        "has-error",
        Boolean(
          $("[data-group-error='service']", grid.parentElement)?.textContent,
        ),
      ),
    );
    renderBookingContext();
  }

  // M4: Inline-Fehler für Leistung bzw. Datum/Zeit statt nur flüchtigem Toast
  function setGroupError(kind, message) {
    const panel = getActiveBookingPanel() || document;
    if (kind === "slot") {
      $$(".slots", panel).forEach((slots) => {
        let node = slots.nextElementSibling?.matches?.(
          "[data-group-error='slot']",
        )
          ? slots.nextElementSibling
          : null;
        if (!node) {
          node = document.createElement("p");
          node.className = "group-error";
          node.dataset.groupError = "slot";
          node.setAttribute("aria-live", "polite");
          slots.after(node);
        }
        node.textContent = message;
      });
    } else {
      $$(`[data-group-error='${kind}']`, panel).forEach((node) => {
        node.textContent = message;
      });
      $$(".service-select-grid", panel).forEach((grid) =>
        grid.classList.toggle("has-error", Boolean(message)),
      );
    }
  }

  function findNextAvailable() {
    const start = new Date();
    for (let offset = 0; offset < 100; offset += 1) {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + offset,
        12,
      );
      if (date.getDay() === 0) continue;
      const key = localDateString(date);
      const slot = availableTimes(key).find((item) => item.available);
      if (slot) return { date: key, time: slot.time };
    }
    return null;
  }

  function chooseNextFreeDate() {
    const start = parseLocalDate(booking.date) || new Date();
    for (let offset = 1; offset <= 100; offset += 1) {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + offset,
        12,
      );
      if (date.getDay() === 0) continue;
      const key = localDateString(date);
      const available = availableTimes(key).find((slot) => slot.available);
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

  const WIZARD_TITLES = [
    "Leistung",
    "Datum & Zeit",
    "Fahrzeug & Daten",
    "Bestätigung",
  ];
  function setWizardStep(step, moveFocus = false) {
    booking.step = Math.max(0, Math.min(3, step));
    $$("[data-wizard-step]").forEach((panel) =>
      panel.classList.toggle(
        "is-visible",
        Number(panel.dataset.wizardStep) === booking.step,
      ),
    );
    $$("[data-step-label]").forEach((item) => {
      const index = Number(item.dataset.stepLabel);
      item.classList.toggle("is-current", index === booking.step);
      item.classList.toggle("is-complete", index < booking.step);
      if (index === booking.step) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      const btn = $("[data-jump-step]", item);
      if (btn) {
        btn.disabled = index > booking.step;
        const badge = $("span", btn);
        if (badge)
          badge.textContent = index < booking.step ? "✓" : String(index + 1);
      }
      let state = $(".sr-only", item);
      if (!state) {
        state = document.createElement("span");
        state.className = "sr-only";
        item.append(state);
      }
      state.textContent =
        index < booking.step
          ? " (erledigt)"
          : index === booking.step
            ? " (aktueller Schritt)"
            : "";
    });
    renderBookingContext();
    const progress = $("#step-progress");
    if (progress) progress.style.width = `${(booking.step / 3) * 100}%`;
    $("#wizard-back")?.toggleAttribute("disabled", booking.step === 0);
    $("#wizard-next")?.classList.toggle("is-hidden", booking.step === 3);
    $("#wizard-submit")?.classList.toggle("is-hidden", booking.step !== 3);
    if (booking.variant === 1)
      document.title = `Schritt ${booking.step + 1} von 4: ${WIZARD_TITLES[booking.step]} – Termin buchen – OnlyCars`;
    if (moveFocus) {
      const heading = $(`[data-wizard-step="${booking.step}"] h2`);
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      announce(
        `Schritt ${booking.step + 1} von 4: ${WIZARD_TITLES[booking.step]}.`,
      );
    }
  }

  function fieldErrorMessage(name) {
    const messages = {
      vehicle:
        "Bitte geben Sie Marke und Modell Ihres Fahrzeugs ein (z. B. VW Golf).",
      plate:
        "Bitte geben Sie Kantonskürzel und 1–6 Ziffern ein (z. B. ZH 13 oder ZH 123 456).",
      mileage:
        "Bitte geben Sie den Kilometerstand nur in ganzen Zahlen an (z. B. 85 000).",
      note: "Ihre Bemerkung darf maximal 500 Zeichen lang sein.",
      file: "Datei nicht unterstützt oder zu gross. Bitte laden Sie JPG, PNG oder PDF bis max. 10 MB hoch.",
      firstName: "Bitte geben Sie Ihren Vornamen ein.",
      lastName: "Bitte geben Sie Ihren Nachnamen ein.",
      email:
        "Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@beispiel.ch).",
      phone:
        "Bitte geben Sie eine gültige Telefonnummer für Rückfragen an (z. B. 079 123 45 67).",
      terms:
        "Bitte akzeptieren Sie die AGB und Datenschutzerklärung, um verbindlich zu buchen.",
    };
    if (name === "vehicle")
      return booking.vehicle.trim().length >= 2 &&
        booking.vehicle.trim().length <= 60
        ? ""
        : messages.vehicle;
    if (name === "plate")
      return /^[A-Z]{2}\s?(\d\s?){1,6}$/i.test(booking.plate.trim())
        ? ""
        : messages.plate;
    if (name === "mileage") {
      const mileage = booking.mileage.trim();
      const ungrouped = mileage.replace(/\s/g, "");
      return !mileage ||
        (/^(?:\d{1,6}|\d{1,3}\s\d{3})$/.test(mileage) &&
          /^\d+$/.test(ungrouped) &&
          Number(ungrouped) <= 999999)
        ? ""
        : messages.mileage;
    }
    if (name === "note") return booking.note.length <= 500 ? "" : messages.note;
    if (name === "file") {
      if (!booking.file) return "";
      const file = booking.file;
      const validType = /\.(jpe?g|png|pdf)$/i.test(file.name);
      return validType && file.size <= 10 * 1024 * 1024 ? "" : messages.file;
    }
    if (name === "firstName" || name === "lastName")
      return /^[\p{L}][\p{L}\s-]{1,}$/u.test(booking[name].trim())
        ? ""
        : messages[name];
    if (name === "email")
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(booking.email.trim())
        ? ""
        : messages.email;
    if (name === "phone")
      return (booking.phone.match(/\d/g) || []).length >= 10
        ? ""
        : messages.phone;
    if (name === "terms") return booking.terms ? "" : messages.terms;
    return "";
  }

  function setBookingError(name, message) {
    const active = getActiveBookingPanel();
    const errors = $$(`[data-error="${name}"]`, active || document);
    errors.forEach((error) => {
      error.textContent = message;
    });
    const inputs = $$(`[name="${name}"]`, active || document);
    inputs.forEach((input) => {
      input.classList.remove("is-valid");
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });
    refreshBookingSummary();
  }

  const BOOKING_FIELDS = [
    "vehicle",
    "plate",
    "mileage",
    "note",
    "file",
    "firstName",
    "lastName",
    "email",
    "phone",
    "terms",
  ];
  function bookingSummaryContainer() {
    const panel = getActiveBookingPanel();
    if (!panel) return null;
    if (booking.variant === 1)
      return $(`[data-wizard-step="2"] .form-card`, panel);
    return $(".form-card", panel);
  }
  // Aktualisiert eine bereits angezeigte Fehlerübersicht live, sobald Fehler behoben werden
  function refreshBookingSummary() {
    const container = bookingSummaryContainer();
    if (!container || !$(":scope > .error-summary", container)) return;
    renderErrorSummary(container, collectBookingErrors());
  }
  function collectBookingErrors() {
    const panel = getActiveBookingPanel() || document;
    return BOOKING_FIELDS.map((name) => {
      const input = $(`[name="${name}"]`, panel);
      const error = $(`[data-error="${name}"]`, panel);
      if (!input || !error?.textContent) return null;
      return {
        id: ensureId(input, "oc-field"),
        label: fieldLabelText(input),
        message: error.textContent,
      };
    }).filter(Boolean);
  }

  function validateBookingFields(names) {
    let valid = true;
    names.forEach((name) => {
      const message = fieldErrorMessage(name);
      if ($(`[name="${name}"]`, getActiveBookingPanel() || document))
        setBookingError(name, message);
      if (message && $(`[name="${name}"]`, getActiveBookingPanel() || document))
        valid = false;
    });
    const container = bookingSummaryContainer();
    const summary = renderErrorSummary(
      container,
      valid ? [] : collectBookingErrors(),
    );
    if (summary) {
      summary.focus({ preventScroll: true });
      summary.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return valid;
  }

  function validateServiceAndDate() {
    if (!booking.service) {
      setGroupError(
        "service",
        "Bitte wählen Sie eine Leistung aus (Ölwechsel, Reifenwechsel oder Reparatur).",
      );
      const firstChoice = $(
        ".service-choice input[data-state-name='service']",
        getActiveBookingPanel(),
      );
      firstChoice?.focus();
      firstChoice
        ?.closest(".service-select-grid")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    if (
      !booking.date ||
      !booking.time ||
      !availableTimes(booking.date).some(
        (slot) => slot.time === booking.time && slot.available,
      )
    ) {
      booking.time = "";
      updateBookingView();
      setGroupError(
        "slot",
        booking.date
          ? "Bitte wählen Sie noch eine freie Uhrzeit aus."
          : "Bitte wählen Sie zuerst einen Tag im Kalender und danach eine freie Uhrzeit.",
      );
      const panel = getActiveBookingPanel();
      const focusTarget = booking.date
        ? $(".slot-button:not(:disabled)", panel)
        : $(".calendar-day:not(:disabled)", panel);
      focusTarget?.focus();
      $(".calendar", panel)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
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
    if (!validateServiceAndDate()) {
      if (booking.variant === 1) {
        setWizardStep(booking.service ? 1 : 0, true);
        validateServiceAndDate();
      }
      return;
    }
    if (
      booking.variant === 1 &&
      !BOOKING_FIELDS.every((name) => !fieldErrorMessage(name))
    )
      setWizardStep(2, true);
    const fields = BOOKING_FIELDS;
    if (!validateBookingFields(fields)) return;
    const form = $("#booking-form");
    const submitter =
      event.submitter || $("button[type='submit']:not(.is-hidden)", form);
    if (!submitter || submitter.disabled) return;
    booking.submitting = true;
    const submitButtons = $$("button[type='submit']", form);
    submitButtons.forEach((button) => {
      button.disabled = true;
    });
    $$(".variant-button").forEach((button) => {
      button.disabled = true;
    });
    submitter.classList.add("is-loading");
    submitter.setAttribute("aria-busy", "true");
    announce("Ihre Buchung wird übermittelt. Bitte warten.");
    window.setTimeout(() => {
      try {
        const bookingRecord = {
          id: id(),
          service: booking.service,
          date: booking.date,
          time: booking.time,
          startTime: booking.time,
          endTime: addMinutesToTime(
            booking.time,
            serviceMinutes(booking.service),
          ),
          vehicle: booking.vehicle.trim(),
          plate: booking.plate.trim().toUpperCase(),
          mileage: booking.mileage.trim(),
          insurance: booking.insurance.trim(),
          firstName: booking.firstName.trim(),
          lastName: booking.lastName.trim(),
          email: booking.email.trim().toLowerCase(),
          phone: booking.phone.trim(),
          note: booking.note.trim(),
          symptoms:
            booking.service === "Reparatur" ? [...booking.symptoms] : [],
          replacementCar: Boolean(booking.replacementCar),
          fileName: booking.file?.name || "",
          status: "Offen",
          createdAt: new Date().toISOString(),
        };
        const previousProfile = data.profile;
        data.bookings.unshift(bookingRecord);
        addNotification(
          `Neue Terminanfrage: ${bookingRecord.firstName} ${bookingRecord.lastName} · ${bookingRecord.service}`,
          bookingRecord.id,
        );
        if (
          data.session?.role === "customer" &&
          data.session.email === bookingRecord.email
        ) {
          data.profile = {
            ...(data.profile || {}),
            firstName: bookingRecord.firstName,
            lastName: bookingRecord.lastName,
            email: bookingRecord.email,
            phone: bookingRecord.phone,
          };
        }
        if (!saveData()) {
          data.bookings = data.bookings.filter(
            (item) => item.id !== bookingRecord.id,
          );
          data.notifications = data.notifications.filter(
            (item) => item.bookingId !== bookingRecord.id,
          );
          data.profile = previousProfile;
          return;
        }
        showConfirmation(bookingRecord);
      } finally {
        booking.submitting = false;
        submitButtons.forEach((button) => {
          button.disabled = false;
        });
        $$(".variant-button").forEach((button) => {
          button.disabled = false;
        });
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

  function resetBookingForm(keepContact = false) {
    booking.service = "";
    booking.symptoms = [];
    booking.replacementCar = false;
    booking.date = "";
    booking.time = "";
    booking.note = "";
    booking.file = null;
    booking.terms = false;
    if (!keepContact) {
      booking.vehicle = "";
      booking.plate = "";
      booking.mileage = "";
      booking.insurance = "";
      booking.firstName = "";
      booking.lastName = "";
      booking.email = "";
      booking.phone = "";
    }
    const form = $("#booking-form");
    if (form) {
      if (!keepContact) {
        form.reset();
      } else {
        $$('input[name="note"], input[name="file"]', form).forEach((el) => {
          el.value = "";
        });
        const noteEl = $('textarea[name="note"]', form);
        if (noteEl) noteEl.value = "";
        $$(
          'input[name="service"], input[name="symptom"], input[name="replacementCar"], input[name="terms"]',
          form,
        ).forEach((el) => {
          el.checked = false;
        });
      }
      $$(".is-invalid, .is-valid", form).forEach((el) => {
        el.classList.remove("is-invalid", "is-valid");
      });
    }
    updateBookingView();
    setWizardStep(0, keepContact);
  }

  function showConfirmation(record) {
    const modal = $("#confirmation-modal");
    if (!modal) return;
    $("[data-confirmation-message]", modal).textContent =
      `Ihre Terminanfrage ist eingegangen, aber noch nicht bestätigt. Der Termin bleibt «Offen», bis die Werkstatt ihn bestätigt. Wir melden uns dazu unter ${record.email}.`;
    const nextSteps = `<p class="confirm-next"><strong>So geht es weiter:</strong> Status ${statusPill("Offen")} = wartet auf Bestätigung durch die Werkstatt · Rückmeldung innert 1 Arbeitstag (Demo) · Erst dann ist der Termin fix · <a href="./termine.html#customer">Zu Meine Termine</a> · <a href="tel:+41441234567">044 123 45 67</a></p>`;
    $("[data-confirmation-summary]", modal).innerHTML =
      `<div class="confirm-grid"><div><span>Leistung</span><strong>${escapeHtml(record.service)}</strong></div><div><span>Termin</span><strong>${escapeHtml(formatDate(record.date, { weekday: "short", day: "numeric", month: "short" }))} · ${escapeHtml(record.time)} Uhr</strong></div><div><span>Fahrzeug</span><strong>${escapeHtml(record.vehicle)} · ${escapeHtml(record.plate)}</strong></div>${record.replacementCar ? `<div><span>Ersatzfahrzeug</span><strong>Angefragt</strong></div>` : ""}${record.symptoms?.length ? `<div class="confirm-wide"><span>Symptome</span><strong>${escapeHtml(record.symptoms.join(", "))}</strong></div>` : ""}</div>${nextSteps}`;
    if (!$("#confirmation-another", modal)) {
      const doneBtn = $("[data-close-modal].button", modal);
      if (doneBtn) {
        doneBtn.removeAttribute("data-close-modal");
        doneBtn.addEventListener("click", () => {
          resetBookingForm(false);
          modal.close();
          window.location.href = "../index.html";
        });
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "confirmation-another";
        btn.className = "button button-secondary";
        btn.textContent = "Weiteren Termin buchen";
        btn.style.marginRight = "8px";
        doneBtn.before(btn);
        btn.addEventListener("click", () => {
          closeModal(btn);
          resetBookingForm(true);
        });
      }
    }
    modal.showModal();
    $("#confirmation-title", modal)?.setAttribute("tabindex", "-1");
    $("#confirmation-title", modal)?.focus();
  }

  function initBooking() {
    const form = $("#booking-form");
    if (!form) return;
    const monthStartToday = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1,
    );
    if (booking.month < monthStartToday) booking.month = monthStartToday;
    renderServiceChoices();
    // Pre-fill aus Query-Parameter (?service=...) oder Kundenprofil
    const urlService = new URLSearchParams(location.search).get("service");
    if (urlService && data.services.some((s) => s.name === urlService))
      booking.service = urlService;
    if (data.session?.role === "customer" && data.profile) {
      ["firstName", "lastName", "email", "phone"].forEach((k) => {
        if (!booking[k] && data.profile[k]) booking[k] = data.profile[k];
      });
      // E2/B3: «Fahrzeug hinzufügen» (?fahrzeug=neu) startet die Buchung ohne das letzte Fahrzeug.
      const newVehicle =
        new URLSearchParams(location.search).get("fahrzeug") === "neu";
      const lastVehicle = newVehicle ? null : bookingsForCustomer()[0];
      if (lastVehicle) {
        if (!booking.vehicle) booking.vehicle = lastVehicle.vehicle;
        if (!booking.plate) booking.plate = lastVehicle.plate;
      }
      ["firstName", "lastName", "email", "phone", "vehicle", "plate"].forEach(
        (k) => syncBookingInputs(k, booking[k], null),
      );
    }
    form.addEventListener("input", (event) => {
      const input = event.target;
      const name = input.dataset.stateName || input.name;
      if (
        !name ||
        !(name in booking) ||
        input.type === "file" ||
        name === "symptoms"
      )
        return;
      if (name === "plate" && input.value !== input.value.toUpperCase()) {
        const caret = input.selectionStart;
        input.value = input.value.toUpperCase();
        try {
          input.setSelectionRange(caret, caret);
        } catch {
          /* nicht alle Typen */
        }
      }
      input.classList.remove("is-valid");
      syncBookingInputs(
        name,
        input.type === "checkbox" ? input.checked : input.value,
        input,
      );
      const error = $(`[data-error="${name}"]`, getActiveBookingPanel());
      if (error?.textContent) setBookingError(name, fieldErrorMessage(name));
    });
    form.addEventListener("change", (event) => {
      const input = event.target;
      if (input.name === "file") {
        booking.file = input.files?.[0] || null;
        updateBookingView();
        const message = fieldErrorMessage("file");
        setBookingError("file", message);
      } else if (input.name === "symptoms") {
        const val = input.value;
        booking.symptoms = input.checked
          ? [...new Set([...booking.symptoms, val])]
          : booking.symptoms.filter((s) => s !== val);
        updateBookingView();
      } else if ((input.dataset.stateName || input.name) === "service") {
        syncBookingInputs("service", input.value, input);
      } else if (
        (input.dataset.stateName || input.name) === "terms" ||
        input.name === "replacementCar"
      ) {
        syncBookingInputs(input.name, input.checked, input);
      } else if (input.name && input.name in booking) {
        syncBookingInputs(input.name, input.value, input);
      }
    });
    form.addEventListener("focusout", (event) => {
      const input = event.target;
      const name = input.name;
      if (
        !name ||
        ![
          "vehicle",
          "plate",
          "mileage",
          "note",
          "firstName",
          "lastName",
          "email",
          "phone",
        ].includes(name)
      )
        return;
      if (input.value.trim() !== "") {
        const message = fieldErrorMessage(name);
        setBookingError(name, message);
        // M4: sichtbarer Erfolgszustand (grüner Rahmen + ✓) für korrekt ausgefüllte Formatfelder
        if (!message && name !== "note") input.classList.add("is-valid");
      }
    });
    form.addEventListener("change", (event) => {
      if (event.target.name === "terms" && event.target.checked)
        setBookingError("terms", "");
    });
    form.addEventListener("keydown", (event) => {
      const day = event.target.closest?.("[data-calendar-date]");
      if (!day) return;
      const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!(event.key in steps)) return;
      event.preventDefault();
      const days = $$("[data-calendar-date]", day.closest(".calendar-grid"));
      let index = days.indexOf(day) + steps[event.key];
      while (index >= 0 && index < days.length && days[index].disabled)
        index += Math.sign(steps[event.key]);
      if (index >= 0 && index < days.length) days[index].focus();
    });
    // Nach dem Neu-Rendern des Kalenders/der Slots geht der Tastaturfokus sonst verloren (WCAG 2.4.3)
    function restoreFocus(selector) {
      window.requestAnimationFrame(() =>
        $(selector, getActiveBookingPanel())?.focus(),
      );
    }
    form.addEventListener("click", (event) => {
      const monthButton = event.target.closest("[data-month-change]");
      if (monthButton) {
        const direction = monthButton.dataset.monthChange;
        booking.month = new Date(
          booking.month.getFullYear(),
          booking.month.getMonth() + Number(direction),
          1,
        );
        booking.date = "";
        booking.time = "";
        updateBookingView();
        announce(
          new Intl.DateTimeFormat("de-CH", {
            month: "long",
            year: "numeric",
          }).format(booking.month),
        );
        restoreFocus(`[data-month-change="${direction}"]:not(:disabled)`);
        return;
      }
      const dateButton = event.target.closest("[data-calendar-date]");
      if (dateButton && !dateButton.disabled) {
        booking.date = dateButton.dataset.calendarDate;
        booking.time = "";
        updateBookingView();
        const free = availableTimes(booking.date).filter(
          (slot) => slot.available,
        ).length;
        announce(
          `${formatDate(booking.date)} gewählt. ${free ? `${free} freie Zeiten verfügbar.` : "An diesem Tag ist nichts mehr frei."}`,
        );
        restoreFocus(`[data-calendar-date="${booking.date}"]`);
        return;
      }
      const slotButton = event.target.closest("[data-slot-time]");
      if (slotButton && !slotButton.disabled) {
        booking.time = slotButton.dataset.slotTime;
        updateBookingView();
        announce(`${booking.time} Uhr gewählt.`);
        restoreFocus(`[data-slot-time="${booking.time}"]`);
        return;
      }
      const jumpBtn = event.target.closest("[data-jump-step]");
      if (jumpBtn && !jumpBtn.disabled) {
        setWizardStep(Number(jumpBtn.dataset.jumpStep), true);
        return;
      }
      if (event.target.closest("[data-next-free]")) {
        chooseNextFreeDate();
        if (booking.time) {
          announce(`${formatDate(booking.date)}, ${booking.time} Uhr gewählt.`);
          restoreFocus(`[data-slot-time="${booking.time}"]`);
        }
      }
    });
    form.addEventListener("submit", bookingSubmit);
    $$(".variant-button").forEach((button) =>
      button.addEventListener("click", () =>
        setVariant(button.dataset.variant),
      ),
    );
    $("#wizard-back")?.addEventListener("click", () =>
      setWizardStep(booking.step - 1, true),
    );
    $("#wizard-next")?.addEventListener("click", () => {
      if (booking.step === 0 && !booking.service)
        return void validateServiceAndDate();
      if (booking.step === 1 && !validateServiceAndDate()) return;
      if (booking.step === 2 && !validateBookingFields(BOOKING_FIELDS)) return;
      setWizardStep(booking.step + 1, true);
    });
    $("#lookup-plate")?.addEventListener("click", () => {
      const plate = booking.plate.trim().toUpperCase();
      if (!/^[A-Z]{2}\s?(\d\s?){1,6}$/.test(plate.trim())) {
        setVariant(3);
        setBookingError("plate", fieldErrorMessage("plate"));
        $("[data-variant-panel='3'] [name='plate']")?.focus();
        return;
      }
      const match = data.bookings.find(
        (item) => item.plate.toUpperCase() === plate,
      );
      const vehicle = match?.vehicle || "VW Golf";
      syncBookingInputs("vehicle", vehicle, null);
      showToast(
        match
          ? `Fahrzeug ${vehicle} gefunden.`
          : `Demo-Fahrzeug ${vehicle} ergänzt.`,
      );
    });
    $("#next-slot")?.addEventListener("click", () => {
      const next = findNextAvailable();
      if (!next)
        return showToast("Leider wurde kein freier Termin gefunden.", "error");
      booking.date = next.date;
      booking.time = next.time;
      const date = parseLocalDate(next.date);
      booking.month = new Date(date.getFullYear(), date.getMonth(), 1);
      updateBookingView();
      showToast(
        `${formatDate(next.date, { day: "numeric", month: "long" })} um ${next.time} Uhr ausgewählt.`,
      );
      restoreFocus(`[data-slot-time="${next.time}"]`);
    });
    $$("[data-close-modal]").forEach((button) =>
      button.addEventListener("click", (event) =>
        closeModal(event.currentTarget),
      ),
    );
    $("#confirmation-modal")?.addEventListener("click", (event) => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    });
    $("#confirmation-modal")?.addEventListener("close", () => {
      if (booking.step === 3) resetBookingForm(false);
    });
    updateBookingView();
    setWizardStep(0);
  }

  function initLogin() {
    const form = $("[data-login-form]");
    if (!form) return;
    const params = new URLSearchParams(location.search);
    let mode =
      params.get("role") === "staff"
        ? "staff"
        : params.get("mode") === "register"
          ? "register"
          : "login";

    function setMode(nextMode) {
      mode = nextMode;
      $$("[data-login-mode]").forEach((button) => {
        const active = button.dataset.loginMode === mode;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", String(active));
        button.tabIndex = active ? 0 : -1;
      });
      const title = $("[data-login-title]");
      const description = $("[data-login-description]");
      const submit = $("[data-login-submit]");
      const confirmField = $("[data-confirm-password-field]");
      const reset = $("[data-reset-password]");
      const note = $("[data-demo-note]");
      if (title)
        title.textContent =
          mode === "staff"
            ? "Werkstatt-Login"
            : mode === "register"
              ? "Konto erstellen"
              : mode === "reset"
                ? "Passwort zurücksetzen"
                : "Anmelden";
      if (description)
        description.textContent =
          mode === "staff"
            ? "Melden Sie sich für den geschützten Werkstattbereich an."
            : mode === "register"
              ? "Mit einem Konto sehen Sie Ihre Termine gesammelt."
              : mode === "reset"
                ? "Geben Sie Ihre E-Mail-Adresse ein. In dieser Demo wird kein E-Mail versendet."
                : "Greifen Sie auf Ihre Termine und Fahrzeugangaben zu.";
      if (submit)
        submit.textContent =
          mode === "staff"
            ? "Werkstatt öffnen"
            : mode === "register"
              ? "Konto erstellen"
              : mode === "reset"
                ? "Zurücksetzen"
                : "Anmelden";
      confirmField?.classList.toggle("is-hidden", mode !== "register");
      const passInput = $("[name='password']", form);
      if (passInput)
        passInput
          .closest(".field")
          .classList.toggle("is-hidden", mode === "reset");
      if (reset) reset.classList.toggle("is-hidden", mode !== "login");
      if (note)
        note.textContent =
          mode === "staff"
            ? "Prototyp: Demo-Werkstattzugang, keine echte Authentifizierung."
            : mode === "reset"
              ? "Zurücksetzen ist eine Demo. Es werden keine E-Mails versendet."
              : "Demo-Kundenlogin: Passwörter werden nicht überprüft oder gespeichert. Ein Konto ist optional.";
      const demoBox = $("[data-demo-fill-box]");
      const demoText = $("[data-demo-fill-text]");
      if (demoBox && demoText) {
        demoBox.classList.toggle(
          "is-hidden",
          mode === "register" || mode === "reset",
        );
        demoText.innerHTML =
          mode === "staff"
            ? `Demo-Werkstatt: <code>${escapeHtml(data.staff.email || "daniel.berisha@onlycars.ch")}</code>`
            : `Demo-Kunde: <code>${escapeHtml(data.users[0]?.email || "luca.meier@beispiel.ch")}</code>`;
      }
      $("[data-login-feedback]").textContent = "";
      form.reset();
      $$(".field-error", form).forEach((node) => {
        node.textContent = "";
      });
      $$("[aria-invalid]", form).forEach((node) =>
        node.removeAttribute("aria-invalid"),
      );
      $$(".is-valid", form).forEach((node) =>
        node.classList.remove("is-valid"),
      );
      $$("input[type='text'][name*='assword']", form).forEach((node) => {
        node.type = "password";
      });
      $$(".password-toggle", form).forEach((node) => {
        node.textContent = "Anzeigen";
        node.setAttribute("aria-pressed", "false");
        node.setAttribute("aria-label", "Passwort anzeigen");
      });
      if (document.body.dataset.page === "login")
        document.title = `${title?.textContent || "Anmelden"} – OnlyCars`;
    }

    function loginError(name, message) {
      const target = $(`[data-error="${name}"]`, form);
      if (target) target.textContent = message;
      const input = $(`[name="${name}"]`, form);
      input?.setAttribute("aria-invalid", "true");
      input?.focus();
    }

    $$("[data-login-mode]").forEach((button) =>
      button.addEventListener("click", () => setMode(button.dataset.loginMode)),
    );
    // M4: Tabs nach ARIA-Pattern mit Pfeiltasten bedienbar (roving tabindex)
    const loginTabs = $$("[data-login-mode]");
    loginTabs.forEach((tab) => {
      tab.setAttribute("aria-controls", ensureId(form, "login-form"));
      tab.addEventListener("keydown", (event) => {
        const index = loginTabs.indexOf(tab);
        let next = null;
        if (event.key === "ArrowRight")
          next = loginTabs[(index + 1) % loginTabs.length];
        if (event.key === "ArrowLeft")
          next = loginTabs[(index - 1 + loginTabs.length) % loginTabs.length];
        if (event.key === "Home") next = loginTabs[0];
        if (event.key === "End") next = loginTabs[loginTabs.length - 1];
        if (!next) return;
        event.preventDefault();
        setMode(next.dataset.loginMode);
        next.focus();
      });
    });
    // M4: Passwort anzeigen/verbergen (reduziert Tippfehler, v. a. auf dem Handy)
    $$("input[type='password']", form).forEach((input) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "password-toggle";
      button.setAttribute("aria-pressed", "false");
      button.textContent = "Anzeigen";
      button.setAttribute("aria-label", "Passwort anzeigen");
      const wrap = document.createElement("span");
      wrap.className = "password-wrap";
      input.before(wrap);
      wrap.append(input, button);
      button.addEventListener("click", () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.textContent = show ? "Verbergen" : "Anzeigen";
        button.setAttribute("aria-pressed", String(show));
        button.setAttribute(
          "aria-label",
          show ? "Passwort verbergen" : "Passwort anzeigen",
        );
        input.focus();
      });
    });
    $("[data-reset-password]")?.addEventListener("click", () =>
      setMode("reset"),
    );
    // M4: Felder werden schon beim Verlassen geprüft (nicht erst beim Absenden)
    function loginFieldMessage(name) {
      const value = $(`[name="${name}"]`, form)?.value || "";
      if (name === "email")
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
          ? ""
          : "Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@beispiel.ch).";
      if (name === "password")
        return value.length >= 8
          ? ""
          : `Das Passwort muss mindestens 8 Zeichen lang sein (bisher ${value.length}).`;
      if (name === "confirmPassword")
        return value === $("[name='password']", form).value
          ? ""
          : "Die Passwörter stimmen nicht überein. Bitte geben Sie dasselbe Passwort erneut ein.";
      return "";
    }
    form.addEventListener("focusout", (event) => {
      const input = event.target;
      if (
        !["email", "password", "confirmPassword"].includes(input.name) ||
        !input.value
      )
        return;
      // Klick auf «Anzeigen» oder einen Tab soll ein halb getipptes Feld nicht als Fehler markieren
      if (
        event.relatedTarget?.classList?.contains("password-toggle") ||
        event.relatedTarget?.dataset?.loginMode
      )
        return;
      if (mode === "reset" && input.name !== "email") return;
      const message = loginFieldMessage(input.name);
      setFieldError(form, input.name, message);
      if (!message) input.classList.add("is-valid");
    });
    $("[data-demo-fill]")?.addEventListener("click", () => {
      const emailInput = $("[name='email']", form);
      const passInput = $("[name='password']", form);
      if (emailInput)
        emailInput.value =
          mode === "staff"
            ? data.staff.email || "daniel.berisha@onlycars.ch"
            : data.users[0]?.email || "luca.meier@beispiel.ch";
      if (passInput) passInput.value = "onlycars123";
      $$(".field-error", form).forEach((node) => {
        node.textContent = "";
      });
      $$("[aria-invalid]", form).forEach((node) =>
        node.removeAttribute("aria-invalid"),
      );
      $("[data-login-submit]", form)?.focus();
      showToast("Demo-Zugangsdaten eingefüllt.");
    });
    form.addEventListener("input", (event) => {
      const error = $(`[data-error="${event.target.name}"]`, form);
      if (error) error.textContent = "";
      event.target.removeAttribute("aria-invalid");
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = $("[name='email']", form).value.trim().toLowerCase();
      const password = $("[name='password']", form).value;
      const confirm = $("[name='confirmPassword']", form).value;
      const feedback = $("[data-login-feedback]");
      const submit = $("[data-login-submit]") || event.submitter;
      if (submit?.getAttribute("aria-busy") === "true") return;
      feedback.textContent = "";
      feedback.classList.remove("is-success");
      const emailErr = loginFieldMessage("email");
      if (mode === "reset") {
        if (emailErr) return loginError("email", emailErr);
        withSimulatedLoad(
          submit,
          () => {
            feedback.textContent =
              "Zurücksetzen ist in der Demo simuliert. Es wurde keine E-Mail versendet.";
            feedback.classList.add("is-success");
          },
          undefined,
          "Anfrage wird gesendet. Bitte warten.",
        );
        return;
      }
      const passErr = loginFieldMessage("password");
      const confirmErr =
        mode === "register" ? loginFieldMessage("confirmPassword") : "";
      if (emailErr) setFieldError(form, "email", emailErr);
      if (passErr) setFieldError(form, "password", passErr);
      if (confirmErr) setFieldError(form, "confirmPassword", confirmErr);
      if (emailErr || passErr || confirmErr) {
        const firstBad = emailErr
          ? "email"
          : passErr
            ? "password"
            : "confirmPassword";
        const firstMsg = emailErr || passErr || confirmErr;
        return loginError(firstBad, firstMsg);
      }
      if (password.length < 8)
        return loginError("password", loginFieldMessage("password"));
      if (mode === "register") {
        if (password !== confirm)
          return loginError(
            "confirmPassword",
            loginFieldMessage("confirmPassword"),
          );
        const existing = data.users.find((user) => user.email === email);
        if (existing)
          return loginError(
            "email",
            "Für diese E-Mail-Adresse besteht bereits ein Konto. Bitte melden Sie sich an.",
          );
      } else if (
        mode === "login" &&
        !data.users.find((item) => item.email === email)
      ) {
        feedback.textContent =
          "E-Mail-Adresse oder Passwort ist nicht korrekt. Sie können auch ohne Konto buchen.";
        return;
      }
      const busyMessage =
        mode === "staff"
          ? "Werkstattbereich wird geöffnet. Bitte warten."
          : mode === "register"
            ? "Konto wird erstellt. Bitte warten."
            : "Anmeldung läuft. Bitte warten.";
      withSimulatedLoad(
        submit,
        () => {
          if (mode === "register") {
            data.users.push({ email });
            data.profile = {
              ...(data.profile || {}),
              email,
              notifications: true,
            };
            data.session = { role: "customer", email };
          } else {
            data.session = {
              role: mode === "staff" ? "staff" : "customer",
              email,
            };
          }
          saveData();
          feedback.textContent =
            mode === "register"
              ? "Konto erstellt. Sie werden weitergeleitet …"
              : "Anmeldung erfolgreich. Sie werden weitergeleitet …";
          feedback.classList.add("is-success");
          location.href =
            data.session.role === "staff"
              ? "./termine.html#workshop"
              : "./termine.html#customer";
        },
        undefined,
        busyMessage,
      );
    });
    setMode(mode);
  }

  function bookingsForCustomer() {
    const email = data.session?.role === "customer" ? data.session.email : "";
    return email
      ? data.bookings.filter((item) => item.email === email)
      : data.bookings;
  }

  function renderCustomerAppointments() {
    const container = $("[data-customer-appointments]");
    if (!container) return;
    const list = bookingsForCustomer().sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
    );
    if (!list.length) {
      container.innerHTML =
        '<div class="empty-state"><h3>Noch keine kommenden Termine</h3><p>Ihre gebuchten Termine erscheinen hier. Sie können auch ohne Kundenkonto buchen.</p><a class="button" href="./termin.html">Termin buchen</a></div>';
      return;
    }
    const guestNote = !data.session
      ? '<p class="staff-note" style="margin-bottom:14px">Demo-Ansicht: Sie sehen alle lokal gespeicherten Termine. <a href="./login.html">Anmelden</a>, um nur Ihre eigenen Termine zu verwalten.</p>'
      : "";
    container.innerHTML = `${guestNote}<div class="appointment-list">${list.map((item) => `<article class="appointment-card card"><div><div class="appointment-date">${escapeHtml(formatDate(item.date, { weekday: "short", day: "numeric", month: "short" }))}</div><strong>${escapeHtml(item.time)} Uhr</strong></div><div><h3>${escapeHtml(item.service)}</h3><p>${escapeHtml(item.vehicle)} · ${escapeHtml(item.plate)}</p>${(() => { const hint = [(item.status || "Offen") === "Offen" ? "Wartet auf Bestätigung der Werkstatt" : item.status === "Bestätigt" ? "Termin ist fix" : "", item.replacementCar ? "Ersatzfahrzeug angefragt" : ""].filter(Boolean).join(" · "); return hint ? `<p>${hint}</p>` : ""; })()}</div><div class="appointment-actions">${statusPill(item.status || "Offen")}<button class="small-button" type="button" data-customer-detail="${escapeHtml(item.id)}">Details</button>${!["Abgeschlossen", "Abgelehnt"].includes(item.status) ? `<button class="small-button" type="button" data-customer-reschedule="${escapeHtml(item.id)}">Verschieben</button><button class="small-button danger" type="button" data-customer-cancel="${escapeHtml(item.id)}">Absagen</button>` : `<button class="small-button danger" type="button" data-customer-delete="${escapeHtml(item.id)}" aria-label="Termin ${escapeHtml(item.service)} vom ${escapeHtml(formatDate(item.date, { day: "numeric", month: "long" }))} löschen">Löschen</button>`}</div></article>`).join("")}</div>`;
  }

  function renderCustomerVehicles() {
    const container = $("[data-customer-vehicles]");
    if (!container) return;
    const bookings = bookingsForCustomer();
    const distinct = new Map();
    bookings.forEach((item) => {
      const key = `${item.vehicle}|${item.plate}`;
      if (!distinct.has(key)) distinct.set(key, item);
    });
    if (!distinct.size) {
      container.innerHTML =
        '<div class="empty-state"><h3>Keine Fahrzeuge gespeichert</h3><p>Fahrzeuge aus Ihren Buchungsanfragen werden hier für Sie angezeigt.</p><a class="button button-secondary" href="./termin.html">Fahrzeug bei Terminbuchung erfassen</a></div>';
      return;
    }
    container.innerHTML = `<div class="vehicle-grid">${[...distinct.values()].map((item) => `<article class="vehicle-card card"><span class="eyebrow">Gespeichertes Fahrzeug</span><h3>${escapeHtml(item.vehicle)}</h3><p>Kontrollschild: <strong>${escapeHtml(item.plate)}</strong></p><p>Kilometerstand: ${escapeHtml(item.mileage || "Nicht angegeben")}</p><p>Zuletzt gebucht: ${escapeHtml(formatDate(item.date, { day: "numeric", month: "long", year: "numeric" }))}</p></article>`).join("")}</div>`;
  }

  function renderCustomerProfile() {
    const container = $("[data-customer-profile]");
    if (!container) return;
    const profile = data.profile || {};
    container.innerHTML = `<form class="profile-card card" data-profile-form novalidate><p class="form-legend">Mit <strong>*</strong> markierte Felder sind Pflichtfelder. Alle weiteren Angaben sind freiwillig.</p><div class="form-grid"><label class="field">Vorname<input name="firstName" value="${escapeHtml(profile.firstName || "")}" autocomplete="given-name" placeholder="z. B. Anna"><small class="field-error" data-error="firstName"></small></label><label class="field">Nachname<input name="lastName" value="${escapeHtml(profile.lastName || "")}" autocomplete="family-name" placeholder="z. B. Muster"><small class="field-error" data-error="lastName"></small></label><label class="field"><span>E-Mail <span aria-hidden="true">*</span></span><input name="email" type="email" value="${escapeHtml(profile.email || data.session?.email || "")}" autocomplete="email" placeholder="name@beispiel.ch" required><small class="field-hint">Wird auch für die Anmeldung verwendet</small><small class="field-error" data-error="email"></small></label><label class="field">Telefon<input name="phone" type="tel" value="${escapeHtml(profile.phone || "")}" autocomplete="tel" placeholder="z. B. 079 123 45 67"><small class="field-hint">Schweizer Nummer mit Vorwahl</small><small class="field-error" data-error="phone"></small></label><label class="field field-wide"><span>Neues Passwort <small>(optional, mindestens 8 Zeichen)</small></span><input name="password" type="password" autocomplete="new-password" placeholder="Leer lassen, um es nicht zu ändern"><small class="field-error" data-error="password"></small></label></div><label class="preference-row"><input type="checkbox" name="notifications" ${profile.notifications === false ? "" : "checked"}><span>Termin- und Serviceinformationen im Kundenbereich anzeigen</span></label><button class="button" type="submit">Änderungen speichern</button></form>`;
  }

  function showCustomerView(name, moveFocus = false) {
    $$("[data-customer-panel]").forEach((panel) =>
      panel.classList.toggle(
        "is-visible",
        panel.dataset.customerPanel === name,
      ),
    );
    $$("[data-customer-view]").forEach((button) => {
      const active = button.dataset.customerView === name;
      button.classList.toggle("is-active", active);
      if (button.closest(".portal-tabs")) {
        if (active) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      }
    });
    if (moveFocus) {
      const heading = $(`[data-customer-panel="${name}"] h2`);
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
  }

  function initPortal() {
    const customer = $("[data-customer-portal]");
    const staff = $("[data-staff-portal]");
    if (!customer || !staff) return;
    const role = data.session?.role;
    const wantsCustomer = ["#customer", "#profile", "#vehicles"].includes(
      location.hash,
    );
    const wantsWorkshop =
      location.hash === "#workshop" || location.hash.startsWith("#workshop/");
    const isStaff = wantsWorkshop || (role === "staff" && !wantsCustomer);
    if (isStaff && role !== "staff") {
      location.href = "./login.html?role=staff";
      return;
    }
    customer.classList.toggle("is-hidden", isStaff);
    staff.classList.toggle("is-hidden", !isStaff);
    $(".portal-welcome")?.classList.toggle("is-hidden", isStaff);
    $("[data-customer-nav]")?.classList.toggle("is-hidden", isStaff);
    $("[data-staff-nav]")?.classList.toggle("is-hidden", !isStaff);
    $("[data-customer-book]")?.classList.toggle("is-hidden", isStaff);
    const brandLabel = $("[data-brand-label]");
    if (brandLabel)
      brandLabel.textContent = isStaff ? "OnlyCars · Werkstatt" : "OnlyCars";
    $("[data-logout]")?.toggleAttribute("hidden", !role);
    $("[data-login-link]")?.toggleAttribute("hidden", Boolean(role));
    const title = $("[data-portal-title]");
    const subtitle = $("[data-portal-subtitle]");
    const portalEyebrow = $(".portal-welcome .eyebrow");
    if (isStaff) {
      renderStaffView(
        location.hash.startsWith("#workshop/")
          ? location.hash.split("/")[1]
          : "dashboard",
      );
    } else {
      if (portalEyebrow) portalEyebrow.textContent = "OnlyCars Kundenbereich";
      if (title)
        title.textContent =
          role === "customer"
            ? `Willkommen${data.profile?.firstName ? `, ${data.profile.firstName}` : ""}.`
            : "Ihre Termine auf einen Blick.";
      if (subtitle)
        subtitle.textContent =
          role === "customer"
            ? "Verwalten Sie Termine, Fahrzeuge und Ihre Kontaktdaten."
            : "Behalten Sie Termine und Fahrzeugangaben im Blick – oder buchen Sie ohne Konto.";
      renderCustomerAppointments();
      renderCustomerVehicles();
      renderCustomerProfile();
      showCustomerView(
        location.hash === "#profile"
          ? "profile"
          : location.hash === "#vehicles"
            ? "vehicles"
            : "appointments",
      );
    }
    $$("[data-staff-view]").forEach((button) =>
      button.addEventListener("click", () =>
        renderStaffView(button.dataset.staffView, { focus: true }),
      ),
    );
    $("[data-logout]")?.addEventListener("click", () => {
      data.session = null;
      saveData();
      location.href = "./login.html";
    });
    $("[data-show-customer]")?.addEventListener("click", (event) => {
      event.preventDefault();
      data.session = null;
      saveData();
      customer.classList.remove("is-hidden");
      staff.classList.add("is-hidden");
      $("[data-logout]")?.setAttribute("hidden", "");
      $("[data-login-link]")?.removeAttribute("hidden");
      if (portalEyebrow) portalEyebrow.textContent = "OnlyCars Kundenbereich";
      if (title) title.textContent = "Ihre Termine auf einen Blick.";
      if (subtitle)
        subtitle.textContent =
          "Behalten Sie Termine und Fahrzeugangaben im Blick – oder buchen Sie ohne Konto.";
      renderCustomerAppointments();
      renderCustomerVehicles();
      renderCustomerProfile();
      showCustomerView("appointments");
      history.replaceState(null, "", "#customer");
    });
    document.addEventListener("click", handlePortalClick);
    document.addEventListener("submit", handlePortalSubmit);
    document.addEventListener("focusout", handlePortalFocusOut);
    document.addEventListener("input", (event) => {
      const form = event.target.closest?.("form");
      if (form && event.target.name) setFieldError(form, event.target.name, "");
    });
    document.addEventListener("change", (event) => {
      const statusSelect = event.target.closest?.(
        "[data-filter-form] [name='status']",
      );
      if (statusSelect) {
        const form = statusSelect.closest("form");
        staffFilter = {
          text: $("[name='query']", form)?.value || "",
          status: statusSelect.value,
        };
        renderStaffView("appointments", staffFilter);
        return;
      }
      const closedBox = event.target.closest?.(
        "[data-hours-form] [name^='closed-']",
      );
      if (closedBox) {
        const idx = closedBox.name.split("-")[1];
        const row = closedBox.closest(".hours-row");
        $$(`input[name="start-${idx}"], input[name="end-${idx}"]`, row).forEach(
          (el) => {
            el.disabled = closedBox.checked;
          },
        );
        return;
      }
      const reschedDate = event.target.closest?.(
        "[data-reschedule-booking] [name='date']",
      );
      if (reschedDate) {
        const form = reschedDate.closest("form");
        const select = $("[name='time']", form);
        const err = $("[data-error='date']", form);
        if (err) err.textContent = "";
        reschedDate.removeAttribute("aria-invalid");
        const slots = availableTimes(reschedDate.value).filter(
          (s) => s.available,
        );
        if (select) {
          select.innerHTML = slots.length
            ? slots
                .map((s) => `<option value="${s.time}">${s.time} Uhr</option>`)
                .join("")
            : '<option value="">Keine freien Zeiten an diesem Tag</option>';
          select.disabled = !slots.length;
        }
      }
    });
    $$("[data-close-modal]").forEach((button) =>
      button.addEventListener("click", (event) =>
        closeModal(event.currentTarget),
      ),
    );
  }

  let staffFilter = { text: "", status: "" };

  function filteredBookings(filterText = "", filterStatus = "") {
    let list = [...data.bookings];
    const needle = filterText.trim().toLowerCase();
    if (needle)
      list = list.filter((item) =>
        [
          item.firstName,
          item.lastName,
          item.email,
          item.vehicle,
          item.plate,
          item.service,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      );
    if (filterStatus)
      list = list.filter((item) => (item.status || "Offen") === filterStatus);
    return list.sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
    );
  }

  function bookingTable(list, isFiltered = false) {
    if (!list.length) {
      if (isFiltered) {
        return '<div class="empty-state"><h3>Keine passenden Termine gefunden</h3><p>Für diesen Filter gibt es aktuell keine Einträge.</p><button class="small-button" type="button" data-staff-action="reset-filter">Filter zurücksetzen</button></div>';
      }
      return '<div class="empty-state"><h3>Noch keine Termine vorhanden</h3><p>Erfassen Sie einen neuen Termin oder laden Sie die Beispieldaten für Tests.</p><div class="detail-actions" style="justify-content:center"><button class="button" type="button" data-staff-action="new">+ Neuer Termin</button><button class="small-button" type="button" data-staff-action="reset-demo">Demo-Daten laden</button></div></div>';
    }
    const telHref = (phone) => String(phone || "").replace(/[^+\d]/g, "");
    return `<div class="staff-table-wrap" tabindex="0" role="region" aria-label="Terminliste"><table class="staff-table"><caption class="sr-only">Werkstatttermine</caption><thead><tr><th scope="col">Termin</th><th scope="col">Kunde</th><th scope="col">Leistung</th><th scope="col">Fahrzeug</th><th scope="col">Status</th><th scope="col">Aktionen</th></tr></thead><tbody>${list.map((item) => `<tr><td data-label="Termin"><span class="nowrap">${escapeHtml(formatDate(item.date, { weekday: "short", day: "numeric", month: "short" }))}</span><br>${escapeHtml(item.time)} Uhr</td><td data-label="Kunde">${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)}<br><a href="tel:${escapeHtml(telHref(item.phone))}">${escapeHtml(item.phone)}</a></td><td data-label="Leistung">${escapeHtml(item.service)}${item.replacementCar ? '<br><small class="muted">+ Ersatzfahrzeug</small>' : ""}${item.symptoms?.length ? `<br><small class="muted">${escapeHtml(item.symptoms.join(", "))}</small>` : ""}</td><td data-label="Fahrzeug">${escapeHtml(item.vehicle)}<br><span class="nowrap">${escapeHtml(item.plate)}</span></td><td data-label="Status">${statusPill(item.status || "Offen")}</td><td data-label="Aktionen"><div class="staff-actions"><button class="small-button" data-staff-action="detail" data-id="${escapeHtml(item.id)}">Öffnen</button>${item.status === "Offen" ? `<button class="small-button" data-staff-action="confirm" data-id="${escapeHtml(item.id)}">Bestätigen</button>` : ""}${item.status === "Bestätigt" ? `<button class="small-button" data-staff-action="complete" data-id="${escapeHtml(item.id)}">Arbeit erledigt</button>` : ""}${item.status === "Offen" ? `<button class="small-button danger" data-staff-action="reject" data-id="${escapeHtml(item.id)}">Ablehnen</button>` : ""}${item.status === "Bestätigt" ? `<button class="small-button danger" data-staff-action="reject" data-id="${escapeHtml(item.id)}">Absagen</button>` : ""}${canDelete(item) ? `<button class="small-button danger" data-staff-action="delete" data-id="${escapeHtml(item.id)}">Löschen</button>` : ""}</div></td></tr>`).join("")}</tbody></table></div>`;
  }

  // Feedback Tag 5: Statistik ist kein eigener Menüpunkt mehr, sondern Teil der Übersicht (max. 7 Navigationspunkte)
  function staffStatisticsSection() {
    const counts = data.services.map((service) => ({
      name: service.name,
      count: data.bookings.filter((item) => item.service === service.name)
        .length,
    }));
    const max = Math.max(1, ...counts.map((item) => item.count));
    return `<section class="staff-statistics" id="staff-statistics" aria-labelledby="staff-statistics-title"><div class="panel-heading"><h3 id="staff-statistics-title">Auswertung</h3></div><div class="staff-stats"><div class="stat-card"><strong>${data.bookings.length}</strong><span>Buchungen insgesamt</span></div><div class="stat-card"><strong>${data.bookings.filter((item) => item.status === "Abgeschlossen").length}</strong><span>Abgeschlossen</span></div><div class="stat-card"><strong>${data.bookings.filter((item) => item.status === "Offen").length}</strong><span>Noch offen</span></div></div><h4>Termine nach Leistung</h4><div class="chart-bars">${counts.map((item) => `<div class="chart-row"><span>${escapeHtml(item.name)}</span><div class="chart-track" role="img" aria-label="${item.count} Buchungen"><div class="chart-fill" style="width:${(item.count / max) * 100}%"></div></div><strong>${item.count}</strong></div>`).join("")}</div><p class="muted">Die Statistik basiert ausschliesslich auf lokalen Demodaten.</p></section>`;
  }

  function renderStaffView(view, options = {}) {
    if (view === "statistics") view = "dashboard";
    const target = $("[data-staff-content]");
    if (!target) return;
    $$("[data-staff-view]").forEach((button) => {
      const active =
        button.dataset.staffView === view ||
        ((view === "detail" || view === "edit") &&
          button.dataset.staffView === "appointments");
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
      if (button.dataset.staffView === "notifications") {
        const unread = data.notifications.filter((item) => !item.read).length;
        const badge = $("span", button);
        if (badge) {
          badge.classList.toggle("is-hidden", !unread);
          badge.textContent = unread ? String(unread) : "";
          badge.setAttribute(
            "aria-label",
            unread ? `${unread} ungelesene Benachrichtigungen` : "",
          );
        }
      }
    });
    const open = data.bookings.filter((item) =>
      ["Offen", "Bestätigt"].includes(item.status || "Offen"),
    ).length;
    const upcoming = data.bookings.filter(
      (item) =>
        item.date >= localDateString(new Date()) && item.status !== "Abgelehnt",
    ).length;
    if (view === "dashboard") {
      target.innerHTML = `<p class="eyebrow">Übersicht</p><div class="staff-toolbar"><div><h2>Guten Tag, ${escapeHtml(data.staff.name || "Werkstattteam")}.</h2></div><button class="button" data-staff-action="new">+ Neuer Termin</button></div><div class="staff-stats"><button type="button" class="stat-card stat-link" data-staff-view-link="appointments"><strong>${open}</strong><span>Offene &amp; bestätigte Termine</span></button><button type="button" class="stat-card stat-link" data-staff-view-link="appointments"><strong>${upcoming}</strong><span>Kommende Termine</span></button><button type="button" class="stat-card stat-link" data-staff-view-link="notifications"><strong>${data.notifications.filter((item) => !item.read).length}</strong><span>Neue Benachrichtigungen</span></button></div><div class="panel-heading"><h3>Nächste Termine</h3><button class="small-button" data-staff-view-link="appointments">Alle Termine ansehen</button></div>${bookingTable(
        filteredBookings()
          .filter((item) => item.date >= localDateString(new Date()))
          .slice(0, 5),
      )}${staffStatisticsSection()}`;
    } else if (view === "appointments") {
      const text = options.text ?? staffFilter.text;
      const status = options.status ?? staffFilter.status;
      staffFilter = { text, status };
      target.innerHTML = `<p class="eyebrow">Terminverwaltung</p><div class="staff-toolbar"><div><h2>Termine</h2></div><button class="button" data-staff-action="new">+ Neuer Termin</button></div><form class="staff-toolbar" data-filter-form><label class="field">Suchen<input name="query" value="${escapeHtml(text)}" placeholder="Kunde, Kontrollschild …"></label><label class="field">Status<select name="status"><option value="">Alle</option>${["Offen", "Bestätigt", "Abgeschlossen", "Abgelehnt"].map((item) => `<option ${status === item ? "selected" : ""}>${item}</option>`).join("")}</select></label><button class="button button-secondary" type="submit">Filter anwenden</button>${text || status ? '<button class="small-button" type="button" data-staff-action="reset-filter">Zurücksetzen</button>' : ""}</form>${bookingTable(filteredBookings(text, status), Boolean(text.trim() || status))}`;
    } else if (view === "detail") {
      const item = data.bookings.find((record) => record.id === options.id);
      if (!item) return renderStaffView("appointments");
      const cleanTel = (p) => String(p || "").replace(/[^+\d]/g, "");
      const fmtKm = (m) => {
        const t = String(m || "").trim();
        return !t ? "Nicht angegeben" : /km$/i.test(t) ? t : `${t} km`;
      };
      target.innerHTML = `<p class="eyebrow">Termindetails</p><div class="panel-heading"><div><h2>${escapeHtml(item.service)}</h2><p class="detail-meta"><span>${escapeHtml(formatDate(item.date))} · ${escapeHtml(item.time)} Uhr</span> ${statusPill(item.status || "Offen")}</p></div><button class="small-button" data-staff-view-link="appointments">← Zurück zu Terminen</button></div><div class="detail-grid"><div class="detail-item"><span>Kunde</span><strong>${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)}</strong></div><div class="detail-item"><span>Kontakt</span><strong><a href="tel:${escapeHtml(cleanTel(item.phone))}">${escapeHtml(item.phone)}</a><br><a href="mailto:${escapeHtml(item.email)}">${escapeHtml(item.email)}</a></strong></div><div class="detail-item"><span>Fahrzeug</span><strong>${escapeHtml(item.vehicle)} · ${escapeHtml(item.plate)}</strong></div><div class="detail-item"><span>Kilometerstand</span><strong>${escapeHtml(fmtKm(item.mileage))}</strong></div><div class="detail-item"><span>Versicherung / Policennummer</span><strong>${escapeHtml(item.insurance || "Nicht angegeben")}</strong></div><div class="detail-item"><span>Ersatzfahrzeug</span><strong>${item.replacementCar ? "Ja, angefragt" : "Nein"}</strong></div>${item.symptoms?.length ? `<div class="detail-item"><span>Symptome</span><strong>${escapeHtml(item.symptoms.join(", "))}</strong></div>` : ""}<div class="detail-item"><span>Bemerkung</span><strong>${escapeHtml(item.note || "Keine Bemerkung")}</strong></div><div class="detail-item"><span>Datei</span><strong>${escapeHtml(item.fileName || "Keine Datei")}</strong></div></div><div class="detail-actions">${item.status === "Offen" ? `<button class="button" data-staff-action="confirm" data-id="${escapeHtml(item.id)}">Bestätigen</button>` : ""}${item.status === "Bestätigt" ? `<button class="button" data-staff-action="complete" data-id="${escapeHtml(item.id)}">Arbeit erledigt</button>` : ""}<button class="button button-secondary" data-staff-action="edit" data-id="${escapeHtml(item.id)}">Bearbeiten</button>${item.status === "Offen" ? `<button class="small-button danger" data-staff-action="reject" data-id="${escapeHtml(item.id)}">Ablehnen</button>` : ""}${item.status === "Bestätigt" ? `<button class="small-button danger" data-staff-action="reject" data-id="${escapeHtml(item.id)}">Termin absagen</button>` : ""}${canDelete(item) ? `<button class="button button-danger" data-staff-action="delete" data-id="${escapeHtml(item.id)}">Termin löschen</button>` : ""}</div>`;
    } else if (view === "edit") {
      const item = data.bookings.find((record) => record.id === options.id);
      if (!item) return renderStaffView("appointments");
      target.innerHTML = `<p class="eyebrow">Termin bearbeiten</p><h2>Termin bearbeiten</h2><form class="staff-form" data-edit-booking="${escapeHtml(item.id)}" novalidate><label class="field">Leistung<select name="service">${data.services.map((s) => `<option ${s.name === item.service ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}</select></label><label class="field">Status<select name="status">${["Offen", "Bestätigt", "Abgeschlossen", "Abgelehnt"].map((status) => `<option ${status === item.status ? "selected" : ""}>${status}</option>`).join("")}</select></label><label class="field">Datum<input name="date" type="date" value="${escapeHtml(item.date)}"><small class="field-error" data-error="date"></small></label><label class="field">Startzeit<input name="startTime" type="time" value="${escapeHtml(item.startTime || item.time)}"><small class="field-error" data-error="startTime"></small></label><label class="field">Endzeit<input name="endTime" type="time" value="${escapeHtml(item.endTime || addMinutesToTime(item.time, 45))}"><small class="field-error" data-error="endTime"></small></label><label class="field field-wide">Interne Bemerkung<textarea name="note" rows="2">${escapeHtml(item.note || "")}</textarea></label><div class="field-wide"><button class="button" type="submit">Änderungen speichern</button> <button class="small-button" type="button" data-staff-action="detail" data-id="${escapeHtml(item.id)}">Abbrechen</button></div></form>`;
    } else if (view === "customers") {
      const customers = new Map();
      data.bookings.forEach((item) => {
        if (!customers.has(item.email)) customers.set(item.email, item);
      });
      const cleanTel = (p) => String(p || "").replace(/[^+\d]/g, "");
      target.innerHTML = `<p class="eyebrow">Kundenverzeichnis</p><h2>Kunden</h2>${customers.size ? `<div class="staff-table-wrap" tabindex="0" role="region" aria-label="Kundenverzeichnis"><table class="staff-table"><caption class="sr-only">Kunden</caption><thead><tr><th scope="col">Name</th><th scope="col">E-Mail</th><th scope="col">Telefon</th><th scope="col">Letzter Termin</th><th scope="col">Fahrzeuge</th></tr></thead><tbody>${[...customers.values()].map((customer) => `<tr><td data-label="Name">${escapeHtml(customer.firstName)} ${escapeHtml(customer.lastName)}</td><td data-label="E-Mail"><a href="mailto:${escapeHtml(customer.email)}">${escapeHtml(customer.email)}</a></td><td data-label="Telefon"><a href="tel:${escapeHtml(cleanTel(customer.phone))}">${escapeHtml(customer.phone)}</a></td><td data-label="Letzter Termin">${escapeHtml(formatDate(customer.date, { day: "numeric", month: "short", year: "numeric" }))}</td><td data-label="Fahrzeuge">${escapeHtml(customer.vehicle)} · <span class="nowrap">${escapeHtml(customer.plate)}</span></td></tr>`).join("")}</tbody></table></div>` : '<div class="empty-state"><h3>Noch keine Kunden</h3><p>Kontaktdaten erscheinen nach einer Buchung.</p></div>'}`;
    } else if (view === "vehicles") {
      const records = new Map();
      data.bookings.forEach((item) => {
        const key = `${item.vehicle}|${item.plate}`;
        const record = records.get(key) || { vehicle: item, nextDate: "" };
        if (record.vehicle.date < item.date) record.vehicle = item;
        if (
          item.date >= localDateString(new Date()) &&
          !["Abgelehnt", "Abgeschlossen"].includes(item.status) &&
          (!record.nextDate || item.date < record.nextDate)
        )
          record.nextDate = item.date;
        records.set(key, record);
      });
      const fmtKm = (m) => {
        const t = String(m || "").trim();
        return !t ? "Nicht angegeben" : /km$/i.test(t) ? t : `${t} km`;
      };
      target.innerHTML = `<p class="eyebrow">Fahrzeugdaten</p><h2>Gespeicherte Kundenfahrzeuge</h2>${
        records.size
          ? `<div class="staff-table-wrap" tabindex="0" role="region" aria-label="Gespeicherte Kundenfahrzeuge"><table class="staff-table"><caption class="sr-only">Gespeicherte Kundenfahrzeuge</caption><thead><tr><th scope="col">Marke &amp; Modell</th><th scope="col">Kontrollschild</th><th scope="col">Kunde</th><th scope="col">Kilometerstand</th><th scope="col">Nächster Termin</th></tr></thead><tbody>${[
              ...records.values(),
            ]
              .map((record) => {
                const vehicle = record.vehicle;
                return `<tr><td data-label="Marke &amp; Modell">${escapeHtml(vehicle.vehicle)}</td><td data-label="Kontrollschild"><span class="nowrap">${escapeHtml(vehicle.plate)}</span></td><td data-label="Kunde">${escapeHtml(vehicle.firstName)} ${escapeHtml(vehicle.lastName)}</td><td data-label="Kilometerstand">${escapeHtml(fmtKm(vehicle.mileage))}</td><td data-label="Nächster Termin">${record.nextDate ? escapeHtml(formatDate(record.nextDate, { day: "numeric", month: "short", year: "numeric" })) : "Kein Termin geplant"}</td></tr>`;
              })
              .join("")}</tbody></table></div>`
          : '<div class="empty-state"><h3>Keine gespeicherten Kundenfahrzeuge</h3><p>Nach der ersten Terminanfrage werden Fahrzeugdaten hier für die Vorbereitung angezeigt.</p></div>'
      }`;
    } else if (view === "services") {
      target.innerHTML = `<p class="eyebrow">Angebot</p><h2>Leistungen verwalten</h2><form class="data-list" data-services-form novalidate>${data.services.map((service, index) => `<div class="data-row service-row"><label class="field">Leistung<input name="name-${index}" value="${escapeHtml(service.name)}" aria-label="Leistung ${index + 1}: Name"></label><label class="field">Preis<input name="price-${index}" value="${escapeHtml(service.price)}" aria-label="Preis für ${escapeHtml(service.name)}"></label><label class="field">Dauer<input name="duration-${index}" value="${escapeHtml(service.duration)}" aria-label="Dauer für ${escapeHtml(service.name)}"></label>${data.services.length > 1 ? `<button type="button" class="small-button danger" data-staff-action="delete-service" data-index="${index}" aria-label="Leistung ${escapeHtml(service.name)} entfernen">Entfernen</button>` : ""}</div>`).join("")}<div class="data-row service-row"><label class="field">Neue Leistung<input name="newName" placeholder="z. B. Klimaservice"></label><label class="field">Preis<input name="newPrice" placeholder="ab CHF 99.–"></label><label class="field">Dauer<input name="newDuration" placeholder="ca. 60 Min."></label></div><button class="button" type="submit">Leistungen speichern</button></form>`;
    } else if (view === "hours") {
      target.innerHTML = `<p class="eyebrow">Betriebszeiten</p><h2>Öffnungszeiten</h2><form class="hours-form" data-hours-form>${data.hours.map((item, index) => `<div class="hours-row"><strong>${escapeHtml(item.day)}</strong><input type="time" name="start-${index}" value="${escapeHtml(item.start)}" aria-label="${escapeHtml(item.day)} Beginn" ${item.closed ? "disabled" : ""}><input type="time" name="end-${index}" value="${escapeHtml(item.end)}" aria-label="${escapeHtml(item.day)} Ende" ${item.closed ? "disabled" : ""}><label class="hours-closed"><input type="checkbox" name="closed-${index}" aria-label="${escapeHtml(item.day)} geschlossen" ${item.closed ? "checked" : ""}><span>Geschlossen</span></label></div><small class="field-error" data-error="hours-${index}"></small>`).join("")}<button class="button" type="submit">Öffnungszeiten speichern</button></form><section class="closed-dates" aria-labelledby="closed-dates-title"><h3 id="closed-dates-title">Einzelne Tage schliessen</h3><p class="muted">Für Ausnahmen wie Feiertage oder Betriebsanlässe. Die normalen Öffnungszeiten bleiben unverändert, nur dieser Tag ist für Buchungen gesperrt.</p><form class="staff-form" data-closed-form novalidate><label class="field"><span>Datum</span><input type="date" name="closedDate" min="${localDateString(new Date())}" required><small class="field-error" data-error="closedDate" aria-live="polite"></small></label><label class="field"><span>Grund (optional)</span><input name="closedReason" maxlength="80" placeholder="z. B. Hochzeit Mitarbeiter"></label><button class="button" type="submit">Tag schliessen</button></form>${(data.closedDates || []).length ? `<div class="data-list">${[...data.closedDates].sort((a, b) => a.date.localeCompare(b.date)).map((entry) => `<article class="data-row"><div><strong>${escapeHtml(formatDate(entry.date))}</strong><p>Geschlossen${entry.reason ? ` · ${escapeHtml(entry.reason)}` : ""}</p></div><div class="staff-actions"><button class="small-button" data-staff-action="reopen-date" data-date="${escapeHtml(entry.date)}" aria-label="${escapeHtml(formatDate(entry.date))} wieder öffnen">Wieder öffnen</button></div></article>`).join("")}</div>` : '<p class="muted">Aktuell sind keine einzelnen Tage geschlossen.</p>'}</section>`;
    } else if (view === "notifications") {
      target.innerHTML = `<p class="eyebrow">Meldungen</p><div class="panel-heading"><div><h2>Benachrichtigungen</h2></div>${data.notifications.some((item) => !item.read) ? '<button class="small-button" data-staff-action="read-all">Alle als gelesen markieren</button>' : ""}</div>${data.notifications.length ? `<div class="data-list">${data.notifications.map((item) => `<article class="data-row" aria-label="${escapeHtml(item.message)}"><div><strong>${escapeHtml(item.message)}</strong><p>${escapeHtml(new Date(item.date).toLocaleString("de-CH"))}${item.read ? " · Gelesen" : " · Neu"}</p></div><div class="staff-actions">${item.bookingId && findBooking(item.bookingId) ? `<button class="small-button" data-staff-action="detail" data-id="${escapeHtml(item.bookingId)}" aria-label="Termin öffnen: ${escapeHtml(item.message)}">Termin öffnen</button>` : ""}${!item.read ? `<button class="small-button" data-staff-action="read-notification" data-id="${escapeHtml(item.id)}" aria-label="Als gelesen markieren: ${escapeHtml(item.message)}">Gelesen</button>` : ""}</div></article>`).join("")}</div>` : '<div class="empty-state"><h3>Keine Benachrichtigungen</h3><p>Neue Terminanfragen werden hier angezeigt.</p></div>'}`;
    } else if (view === "account") {
      target.innerHTML = `<p class="eyebrow">Werkstattkonto</p><h2>Konto &amp; Einstellungen</h2><form class="staff-form" data-staff-account><label class="field">Anzeigename<input name="name" value="${escapeHtml(data.staff.name || "")}"></label><label class="field">E-Mail<input name="email" type="email" value="${escapeHtml(data.staff.email || "")}"></label><div class="field-wide"><button class="button" type="submit">Konto speichern</button></div></form><p class="staff-note">Demo-Anmeldung: Es findet keine echte Authentifizierung statt.</p>`;
    } else if (view === "help") {
      target.innerHTML = `<p class="eyebrow">Support</p><h2>Hilfe &amp; Kontakt</h2><div class="data-list"><article class="data-row"><div><strong>Fragen zur Werkstattverwaltung?</strong><p>Unser Team hilft Ihnen gerne weiter.</p></div><a class="button button-secondary" href="tel:+41441234567">044 123 45 67</a></article><article class="data-row"><div><strong>Demo-Hinweis &amp; Einzelstandort</strong><p>Aktueller Release: Einzelstandort Werkstrasse 12, 8005 Zürich. Änderungen werden lokal im Browser gespeichert.</p></div></article><article class="data-row"><div><strong>Termin ablehnen</strong><p>Eine Ablehnung wird erst nach Bestätigung gespeichert. Danach wird eine simulierte Kundenbenachrichtigung vorgemerkt.</p></div></article><article class="data-row"><div><strong>Demo-Daten zurücksetzen</strong><p>Stellt die ursprünglichen Beispieltermine (u. a. Marko Lück, Luca Meier, Margrit Keller) für Usability-Tests wieder her.</p></div><button type="button" class="small-button danger" data-staff-action="reset-demo">Demo zurücksetzen</button></article></div>`;
    }
    target.dataset.currentView = view;
    if (options.feedback) {
      const banner = document.createElement("p");
      banner.className = "form-status is-success staff-feedback";
      banner.setAttribute("role", "status");
      banner.textContent = options.feedback;
      target.prepend(banner);
    }
    const viewHeading = $("h2", target);
    if (viewHeading) {
      viewHeading.tabIndex = -1;
      document.title = `${viewHeading.textContent} – Werkstatt – OnlyCars`;
      if (options.focus) viewHeading.focus();
    }
  }

  function findBooking(recordId) {
    return data.bookings.find((item) => item.id === recordId);
  }

  function handlePortalClick(event) {
    const close = event.target.closest("[data-close-modal]");
    if (close) return closeModal(close);
    const staffLink = event.target.closest("[data-staff-view-link]");
    if (staffLink) return renderStaffView(staffLink.dataset.staffViewLink);
    const action = event.target.closest("[data-staff-action]");
    if (action) {
      const item = findBooking(action.dataset.id);
      if (action.dataset.staffAction === "new")
        return showNewAppointmentModal();
      if (action.dataset.staffAction === "detail" && item)
        return renderStaffView("detail", { id: item.id });
      if (action.dataset.staffAction === "edit" && item)
        return renderStaffView("edit", { id: item.id });
      if (action.dataset.staffAction === "confirm" && item) {
        return withSimulatedLoad(action, () => {
          item.status = "Bestätigt";
          addNotification(
            `Termin bestätigt: ${item.firstName} ${item.lastName} · ${item.service} (${item.time} Uhr)`,
            item.id,
          );
          saveData();
          const msg = `Termin von ${item.firstName} ${item.lastName} wurde bestätigt.`;
          showToast(msg);
          const current =
            $("[data-staff-content]")?.dataset.currentView || "dashboard";
          renderStaffView(current === "detail" ? "detail" : current, {
            id: item.id,
            feedback: msg,
          });
        });
      }
      if (action.dataset.staffAction === "reopen-date") {
        data.closedDates = (data.closedDates || []).filter(
          (entry) => entry.date !== action.dataset.date,
        );
        saveData();
        const msg = `${formatDate(action.dataset.date)} ist wieder geöffnet.`;
        showToast(msg);
        return renderStaffView("hours", { feedback: msg });
      }
      if (action.dataset.staffAction === "reset-filter") {
        staffFilter = { text: "", status: "" };
        return renderStaffView("appointments", {
          text: "",
          status: "",
          focus: true,
        });
      }
      if (action.dataset.staffAction === "delete-service") {
        const idx = Number(action.dataset.index);
        if (
          data.services.length > 1 &&
          idx >= 0 &&
          idx < data.services.length
        ) {
          const removed = data.services.splice(idx, 1)[0];
          saveData();
          showToast(`Leistung «${removed.name}» entfernt.`);
          return renderStaffView("services", {
            feedback: `Leistung «${removed.name}» wurde entfernt.`,
          });
        }
      }
      if (action.dataset.staffAction === "reset-demo") {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        const fresh = createInitialData();
        fresh.session = data.session;
        Object.assign(data, fresh);
        saveData();
        const msg = "Demo-Daten wurden zurückgesetzt.";
        showToast(msg);
        announce(msg);
        return renderStaffView("dashboard", { feedback: msg });
      }
      if (action.dataset.staffAction === "reject" && item)
        return confirmReject(item);
      if (action.dataset.staffAction === "complete" && item)
        return confirmComplete(item);
      if (action.dataset.staffAction === "delete" && item && canDelete(item))
        return confirmDelete(item, "staff");
      if (action.dataset.staffAction === "read-notification") {
        const notification = data.notifications.find(
          (record) => record.id === action.dataset.id,
        );
        if (notification) notification.read = true;
        saveData();
        const msg = "Benachrichtigung als gelesen markiert.";
        showToast(msg);
        announce(msg);
        return renderStaffView("notifications", { feedback: msg });
      }
      if (action.dataset.staffAction === "read-all") {
        data.notifications.forEach((notification) => {
          notification.read = true;
        });
        saveData();
        const msg = "Alle Benachrichtigungen als gelesen markiert.";
        showToast(msg);
        announce(msg);
        return renderStaffView("notifications", { feedback: msg });
      }
    }
    const customerViewBtn = event.target.closest("[data-customer-view]");
    if (customerViewBtn)
      return showCustomerView(customerViewBtn.dataset.customerView, true);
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
      return;
    }
    const deleteButton = event.target.closest("[data-customer-delete]");
    if (deleteButton) {
      const item = findBooking(deleteButton.dataset.customerDelete);
      if (item && canDelete(item)) confirmDelete(item, "customer");
      return;
    }
    const rescheduleButton = event.target.closest("[data-customer-reschedule]");
    if (rescheduleButton) {
      const item = findBooking(rescheduleButton.dataset.customerReschedule);
      if (item) openCustomerReschedule(item);
    }
  }

  const canDelete = (item) =>
    ["Abgeschlossen", "Abgelehnt"].includes(item.status);

  function confirmDelete(item, role) {
    setModal(
      `<p class="eyebrow">Termin löschen</p><h2>Termin endgültig löschen?</h2><p>${escapeHtml(item.service)} am ${escapeHtml(formatDate(item.date))} um ${escapeHtml(item.time)} Uhr${role === "staff" ? ` von ${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)}` : ""} wird aus der Liste entfernt. Das kann nicht rückgängig gemacht werden.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Abbrechen</button><button type="button" class="button button-danger" data-confirm-delete="${escapeHtml(item.id)}" data-delete-role="${role}">Endgültig löschen</button></div>`,
    );
  }

  function confirmReject(item) {
    const cancel = item.status === "Bestätigt";
    setModal(
      `<p class="eyebrow">Termin ${cancel ? "absagen" : "ablehnen"}</p><h2>Termin wirklich ${cancel ? "absagen" : "ablehnen"}?</h2><p>Der ${cancel ? "bereits bestätigte " : ""}Termin von ${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)} wird auf «Abgelehnt» gesetzt. Erst danach wird eine simulierte Benachrichtigung vorgemerkt. Es wurde noch keine Nachricht versendet.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Abbrechen</button><button type="button" class="button button-danger" data-confirm-reject="${escapeHtml(item.id)}">Termin ${cancel ? "absagen" : "ablehnen"}</button></div>`,
    );
  }

  function confirmComplete(item) {
    setModal(
      `<p class="eyebrow">Arbeit erledigt</p><h2>Ist die Arbeit am Fahrzeug fertig?</h2><p>${escapeHtml(item.service)} für ${escapeHtml(item.firstName)} ${escapeHtml(item.lastName)} wird als «Abgeschlossen» markiert. Das ist nicht die Terminbestätigung – das Fahrzeug ist damit fertig und abholbereit.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Abbrechen</button><button type="button" class="button" data-confirm-complete="${escapeHtml(item.id)}">Ja, Arbeit erledigt</button></div>`,
    );
  }

  function confirmCustomerCancel(item) {
    setModal(
      `<p class="eyebrow">Termin verwalten</p><h2>Termin absagen?</h2><p>${escapeHtml(item.service)} am ${escapeHtml(formatDate(item.date))} um ${escapeHtml(item.time)} Uhr. In der Demo wird die Anfrage lokal als abgelehnt markiert; es wird keine E-Mail versendet.</p><div class="detail-actions"><button type="button" class="button button-secondary" data-close-modal>Zurück</button><button type="button" class="button" data-confirm-cancel="${escapeHtml(item.id)}">Absage bestätigen</button></div>`,
    );
  }

  function openCustomerReschedule(item) {
    const slots = availableTimes(item.date).filter((s) => s.available);
    const slotOptions = slots.length
      ? slots
          .map(
            (slot) =>
              `<option value="${slot.time}" ${slot.time === item.time ? "selected" : ""}>${slot.time} Uhr</option>`,
          )
          .join("")
      : '<option value="">Keine freien Zeiten an diesem Tag</option>';
    setModal(
      `<p class="eyebrow">Termin verschieben</p><h2>Termin verschieben</h2><p>Wählen Sie ein neues Datum und eine neue Uhrzeit für <strong>${escapeHtml(item.service)}</strong> (${escapeHtml(item.vehicle)}).</p><form class="staff-form" data-reschedule-booking="${escapeHtml(item.id)}" novalidate><label class="field"><span>Neues Datum <span aria-hidden="true">*</span></span><input name="date" type="date" min="${localDateString(new Date())}" value="${escapeHtml(item.date)}" required><small class="field-hint">Geschlossene Tage sind nicht buchbar</small><small class="field-error" data-error="date" aria-live="polite"></small></label><label class="field"><span>Neue Uhrzeit <span aria-hidden="true">*</span></span><select name="time" required ${slots.length ? "" : "disabled"}>${slotOptions}</select><small class="field-error" data-error="time" aria-live="polite"></small></label><div class="field-wide detail-actions"><button type="button" class="button button-secondary" data-close-modal>Abbrechen</button><button type="submit" class="button">Neuen Termin speichern</button></div></form>`,
    );
  }

  function showCustomerDetail(item) {
    const panel = $("[data-customer-panel='appointment-detail']");
    if (!panel) return;
    $("[data-appointment-detail]", panel).innerHTML =
      `<p class="eyebrow">Termindetails</p><button class="small-button" type="button" data-customer-view="appointments">← Zurück zu Terminen</button><h2>${escapeHtml(item.service)}</h2><div class="detail-grid"><div class="detail-item"><span>Termin</span><strong>${escapeHtml(formatDate(item.date))} · ${escapeHtml(item.time)} Uhr</strong></div><div class="detail-item"><span>Status</span><strong>${statusPill(item.status || "Offen")}</strong></div><div class="detail-item"><span>Fahrzeug</span><strong>${escapeHtml(item.vehicle)} · ${escapeHtml(item.plate)}</strong></div><div class="detail-item"><span>Kontakt</span><strong>${escapeHtml(item.email)} · ${escapeHtml(item.phone)}</strong></div><div class="detail-item"><span>Ersatzfahrzeug</span><strong>${item.replacementCar ? "Ja, angefragt" : "Nein"}</strong></div>${item.symptoms?.length ? `<div class="detail-item"><span>Symptome</span><strong>${escapeHtml(item.symptoms.join(", "))}</strong></div>` : ""}<div class="detail-item"><span>Bemerkung</span><strong>${escapeHtml(item.note || "Keine Bemerkung")}</strong></div></div>${!["Abgeschlossen", "Abgelehnt"].includes(item.status) ? `<div class="detail-actions"><button class="button button-secondary" type="button" data-customer-reschedule="${escapeHtml(item.id)}">Termin verschieben</button><button class="small-button danger" type="button" data-customer-cancel="${escapeHtml(item.id)}">Termin absagen</button></div>` : `<div class="detail-actions"><button class="small-button danger" type="button" data-customer-delete="${escapeHtml(item.id)}">Termin löschen</button></div>`}`;
    $$("[data-customer-panel]").forEach((itemPanel) =>
      itemPanel.classList.toggle("is-visible", itemPanel === panel),
    );
  }

  function showNewAppointmentModal() {
    // M4: W11 auf dem Niveau des Buchungsformulars (Legende, *, Beispiele, Formathinweise, Prüfung beim Verlassen)
    const req = '<span aria-hidden="true">*</span>';
    setModal(
      `<p class="eyebrow">Neuer Termin</p><h2>Termin erfassen</h2><form class="staff-form" data-new-booking novalidate><p class="form-legend field-wide">Mit <strong>*</strong> markierte Felder sind Pflichtfelder. Alle weiteren Angaben sind freiwillig.</p><label class="field"><span>Vorname ${req}</span><input name="firstName" autocomplete="off" placeholder="z. B. Anna" required><small class="field-error" data-error="firstName"></small></label><label class="field"><span>Nachname ${req}</span><input name="lastName" autocomplete="off" placeholder="z. B. Muster" required><small class="field-error" data-error="lastName"></small></label><label class="field"><span>E-Mail ${req}</span><input name="email" type="email" autocomplete="off" placeholder="name@beispiel.ch" required><small class="field-hint">Für die Terminbestätigung an den Kunden</small><small class="field-error" data-error="email"></small></label><label class="field"><span>Telefon</span><input name="phone" type="tel" autocomplete="off" placeholder="z. B. 079 123 45 67"><small class="field-hint">Schweizer Nummer mit Vorwahl, für Rückfragen</small><small class="field-error" data-error="phone"></small></label><label class="field"><span>Leistung ${req}</span><select name="service" required>${data.services.map((service) => `<option>${escapeHtml(service.name)}</option>`).join("")}</select><small class="field-hint">Dauer gemäss Leistungsliste</small></label><label class="field"><span>Fahrzeug</span><input name="vehicle" placeholder="z. B. VW Golf"><small class="field-hint">Marke und Modell</small><small class="field-error" data-error="vehicle"></small></label><label class="field"><span>Kontrollschild</span><input name="plate" placeholder="z. B. ZH 123 456"><small class="field-hint">Kantonskürzel und Nummer</small><small class="field-error" data-error="plate"></small></label><label class="field"><span>Datum ${req}</span><input name="date" type="date" min="${localDateString(new Date())}" value="${localDateString(new Date())}" required><small class="field-hint">Heute oder später</small><small class="field-error" data-error="date"></small></label><label class="field"><span>Startzeit ${req}</span><input name="startTime" type="time" value="09:00" required><small class="field-hint">Format HH:MM, z. B. 09:00</small><small class="field-error" data-error="startTime"></small></label><label class="field"><span>Endzeit ${req}</span><input name="endTime" type="time" value="10:00" required><small class="field-hint">Muss nach der Startzeit liegen</small><small class="field-error" data-error="endTime"></small></label><div class="field-wide detail-actions"><button class="button button-secondary" type="button" data-close-modal>Abbrechen</button><button class="button" type="submit">Termin speichern</button></div></form>`,
    );
  }

  // M4: Feldprüfung für Werkstatt- und Profilformulare (beim Verlassen des Feldes und beim Speichern)
  function workshopFieldMessage(form, name) {
    const value = String($(`[name="${name}"]`, form)?.value || "").trim();
    const optionalName = form.matches("[data-profile-form]");
    if (name === "firstName")
      return (optionalName && !value) || /^[\p{L}][\p{L}\s'-]+$/u.test(value)
        ? ""
        : "Bitte geben Sie den Vornamen ein (mind. 2 Buchstaben, z. B. Anna).";
    if (name === "lastName")
      return (optionalName && !value) || /^[\p{L}][\p{L}\s'-]+$/u.test(value)
        ? ""
        : "Bitte geben Sie den Nachnamen ein (mind. 2 Buchstaben, z. B. Muster).";
    if (name === "email")
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
        ? ""
        : "Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@beispiel.ch).";
    if (name === "phone")
      return !value || (value.match(/\d/g) || []).length >= 10
        ? ""
        : "Bitte geben Sie eine Telefonnummer mit Vorwahl ein (mind. 10 Ziffern, z. B. 079 123 45 67).";
    if (name === "vehicle")
      return !value || value.length >= 2
        ? ""
        : "Bitte geben Sie Marke und Modell ein (z. B. VW Golf).";
    if (name === "plate")
      return !value || /^[A-Z]{2}\d{1,6}$/i.test(value.replace(/\s/g, ""))
        ? ""
        : "Bitte geben Sie das Kontrollschild mit Kantonskürzel ein (z. B. ZH 123 456).";
    if (name === "password")
      return !value || value.length >= 8
        ? ""
        : `Das neue Passwort muss mindestens 8 Zeichen lang sein (bisher ${value.length}).`;
    return "";
  }

  function serviceFieldMessage(form, name) {
    const value = String($(`[name="${name}"]`, form)?.value || "").trim();
    const examples = {
      name: "Name der Leistung (z. B. Ölwechsel)",
      price: "Preis (z. B. ab CHF 99.–)",
      duration: "Dauer (z. B. ca. 60 Min.)",
    };
    const existing = name.match(/^(name|price|duration)-\d+$/);
    if (existing)
      return value
        ? ""
        : `Bitte geben Sie ${existing[1] === "name" ? "den" : existing[1] === "price" ? "einen" : "die"} ${examples[existing[1]]} ein.`;
    const fresh = name.match(/^new(Name|Price|Duration)$/);
    if (!fresh) return "";
    const anyFilled = ["newName", "newPrice", "newDuration"].some((field) =>
      String($(`[name="${field}"]`, form)?.value || "").trim(),
    );
    return !anyFilled || value
      ? ""
      : `Für die neue Leistung fehlt noch: ${examples[fresh[1].toLowerCase()]}.`;
  }

  function handlePortalFocusOut(event) {
    const input = event.target;
    const form = input.closest?.("form");
    if (!form || !input.name || input.type === "checkbox") return;
    if (event.relatedTarget?.matches?.("[data-close-modal]")) return;
    let message = null;
    if (
      ["date", "startTime", "endTime"].includes(input.name) &&
      form.matches("[data-new-booking], [data-edit-booking]")
    ) {
      validateWorkshopSchedule(form);
      return;
    }
    if (form.matches("[data-new-booking], [data-profile-form]")) {
      if (!input.value.trim()) return;
      message = workshopFieldMessage(form, input.name);
    } else if (form.matches("[data-services-form]")) {
      if (/^new/.test(input.name)) return;
      message = serviceFieldMessage(form, input.name);
    } else return;
    setFieldError(form, input.name, message);
    if (
      !message &&
      input.value.trim() &&
      input.tagName === "INPUT" &&
      input.type !== "password"
    )
      input.classList.add("is-valid");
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
    setError(
      "date",
      !date.value
        ? "Bitte wählen Sie ein Datum."
        : date.value < localDateString(new Date())
          ? "Das Datum darf nicht in der Vergangenheit liegen."
          : "",
    );
    setError(
      "startTime",
      !/^\d{2}:\d{2}$/.test(start.value)
        ? "Bitte geben Sie eine gültige Startzeit im Format HH:MM ein."
        : "",
    );
    setError(
      "endTime",
      !/^\d{2}:\d{2}$/.test(end.value)
        ? "Bitte geben Sie eine gültige Endzeit im Format HH:MM ein."
        : start.value && end.value && end.value <= start.value
          ? "Die Endzeit muss nach der Startzeit liegen."
          : "",
    );
    return valid;
  }

  function handlePortalSubmit(event) {
    const form = event.target;
    const submitter = event.submitter || $("button[type='submit']", form);
    if (submitter?.getAttribute("aria-busy") === "true") {
      event.preventDefault();
      return;
    }
    if (form.matches("[data-filter-form]")) {
      event.preventDefault();
      renderStaffView("appointments", {
        text: $("[name='query']", form).value,
        status: $("[name='status']", form).value,
      });
    } else if (form.matches("[data-edit-booking]")) {
      event.preventDefault();
      if (!validateWorkshopSchedule(form)) {
        $("[aria-invalid='true']", form)?.focus();
        return;
      }
      const item = findBooking(form.dataset.editBooking);
      if (!item) return;
      withSimulatedLoad(
        submitter,
        () => {
          item.service = $("[name='service']", form)?.value || item.service;
          item.date = $("[name='date']", form).value;
          item.time = $("[name='startTime']", form).value;
          item.startTime = item.time;
          item.endTime = $("[name='endTime']", form).value;
          item.status = $("[name='status']", form).value;
          item.note = $("[name='note']", form)?.value.trim() ?? item.note;
          saveData();
          showToast("Termin wurde aktualisiert.");
          renderStaffView("detail", {
            id: item.id,
            feedback: "Änderungen am Termin wurden gespeichert.",
          });
        },
        undefined,
        "Änderungen werden gespeichert. Bitte warten.",
      );
    } else if (form.matches("[data-new-booking]")) {
      event.preventDefault();
      let valid = true;
      ["firstName", "lastName", "email", "phone", "vehicle", "plate"].forEach(
        (name) => {
          if (setFieldError(form, name, workshopFieldMessage(form, name)))
            valid = false;
        },
      );
      if (!validateWorkshopSchedule(form)) valid = false;
      if (!valid) {
        $("[aria-invalid='true']", form)?.focus();
        return;
      }
      const values = Object.fromEntries(new FormData(form).entries());
      Object.keys(values).forEach((key) => {
        values[key] = String(values[key]).trim();
      });
      withSimulatedLoad(
        submitter,
        () => {
          const item = {
            id: id(),
            ...values,
            plate: values.plate.toUpperCase(),
            email: values.email.toLowerCase(),
            mileage: "",
            note: "",
            fileName: "",
            symptoms: [],
            replacementCar: false,
            status: "Offen",
            createdAt: new Date().toISOString(),
            time: values.startTime,
          };
          data.bookings.unshift(item);
          addNotification(
            `Neuer Werkstatttermin erfasst: ${item.firstName} ${item.lastName}`,
            item.id,
          );
          saveData();
          closeModal(form);
          showToast("Neuer Termin wurde gespeichert.");
          renderStaffView("appointments", {
            feedback: `Neuer Termin für ${item.firstName} ${item.lastName} gespeichert.`,
          });
        },
        undefined,
        "Neuer Termin wird gespeichert. Bitte warten.",
      );
    } else if (form.matches("[data-closed-form]")) {
      event.preventDefault();
      const dateEl = $("[name='closedDate']", form);
      const reason = $("[name='closedReason']", form).value.trim();
      const dateKey = dateEl.value;
      const message = !dateKey
        ? "Bitte wählen Sie ein Datum."
        : dateKey < localDateString(new Date())
          ? "Bitte wählen Sie ein heutiges oder zukünftiges Datum."
          : closedDateEntry(dateKey)
            ? "Dieser Tag ist bereits geschlossen."
            : "";
      const err = $("[data-error='closedDate']", form);
      if (err) err.textContent = message;
      if (message) {
        dateEl.setAttribute("aria-invalid", "true");
        dateEl.focus();
        return;
      }
      dateEl.removeAttribute("aria-invalid");
      const affected = data.bookings.filter(
        (item) =>
          item.date === dateKey &&
          item.status !== "Abgelehnt" &&
          item.status !== "Abgeschlossen",
      ).length;
      data.closedDates = [...(data.closedDates || []), { date: dateKey, reason }];
      saveData();
      const msg = `${formatDate(dateKey)} ist geschlossen.${affected ? ` Achtung: ${affected} bestehende${affected === 1 ? "r Termin" : " Termine"} an diesem Tag – bitte Kunden kontaktieren.` : ""}`;
      showToast(msg);
      renderStaffView("hours", { feedback: msg });
    } else if (form.matches("[data-hours-form]")) {
      event.preventDefault();
      let valid = true;
      data.hours.forEach((item, index) => {
        const closed = $(`[name="closed-${index}"]`, form).checked;
        const startEl = $(`[name="start-${index}"]`, form);
        const endEl = $(`[name="end-${index}"]`, form);
        const start = startEl.value;
        const end = endEl.value;
        const error = $(`[data-error="hours-${index}"]`, form);
        const badTime =
          !closed &&
          (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end));
        const badOrder = !closed && start && end && end <= start;
        if (error)
          error.textContent = badTime
            ? "Bitte geben Sie gültige Zeiten im Format HH:MM ein."
            : badOrder
              ? "Die Endzeit muss nach der Startzeit liegen."
              : "";
        [startEl, endEl].forEach((el) => {
          if (badTime || badOrder) el.setAttribute("aria-invalid", "true");
          else el.removeAttribute("aria-invalid");
        });
        if (badTime || badOrder) valid = false;
        data.hours[index] = { ...item, closed, start, end };
      });
      if (!valid) {
        $("[aria-invalid='true']", form)?.focus();
        return;
      }
      $("[data-form-status]", form)?.remove();
      withSimulatedLoad(
        submitter,
        () => {
          saveData();
          setFormStatus(form, "Öffnungszeiten wurden gespeichert.");
          showToast("Öffnungszeiten wurden gespeichert.");
        },
        undefined,
        "Öffnungszeiten werden gespeichert. Bitte warten.",
      );
    } else if (form.matches("[data-services-form]")) {
      event.preventDefault();
      // M4: Fehler direkt beim betroffenen Feld statt nur als Toast
      let invalid = 0;
      $$("input[name]", form).forEach((input) => {
        if (
          setFieldError(form, input.name, serviceFieldMessage(form, input.name))
        )
          invalid += 1;
      });
      if (invalid) {
        $("[aria-invalid='true']", form)?.focus();
        showToast(
          invalid === 1
            ? "Bitte korrigieren Sie das markierte Feld."
            : `Bitte korrigieren Sie die ${invalid} markierten Felder.`,
          "error",
        );
        return;
      }
      const formData = new FormData(form);
      const services = data.services.map((service, index) => ({
        name: String(formData.get(`name-${index}`)).trim(),
        price: String(formData.get(`price-${index}`)).trim(),
        duration: String(formData.get(`duration-${index}`)).trim(),
      }));
      if (
        services.some(
          (service) => !service.name || !service.price || !service.duration,
        )
      )
        return showToast(
          "Bitte füllen Sie alle Angaben zu den Leistungen aus.",
          "error",
        );
      const newName = String(formData.get("newName") || "").trim();
      const newPrice = String(formData.get("newPrice") || "").trim();
      const newDuration = String(formData.get("newDuration") || "").trim();
      if (newName || newPrice || newDuration) {
        if (!newName || !newPrice || !newDuration)
          return showToast(
            "Bitte ergänzen Sie Name, Preis und Dauer der neuen Leistung.",
            "error",
          );
        services.push({
          name: newName,
          price: newPrice,
          duration: newDuration,
        });
      }
      withSimulatedLoad(
        submitter,
        () => {
          data.services = services;
          saveData();
          showToast("Leistungen wurden gespeichert.");
          renderStaffView("services");
        },
        undefined,
        "Leistungen werden gespeichert. Bitte warten.",
      );
    } else if (form.matches("[data-staff-account]")) {
      event.preventDefault();
      const email = $("[name='email']", form).value.trim();
      if (
        setFieldError(
          form,
          "email",
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
            ? ""
            : "Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@onlycars.ch).",
        )
      ) {
        $("[name='email']", form)?.focus();
        return;
      }
      const name = $("[name='name']", form).value.trim();
      withSimulatedLoad(
        submitter,
        () => {
          data.staff = { name, email };
          saveData();
          showToast("Werkstattkonto wurde gespeichert.");
          renderStaffView("account");
          setFormStatus(
            $("[data-staff-account]"),
            "Werkstattkonto wurde gespeichert.",
          );
        },
        undefined,
        "Werkstattkonto wird gespeichert. Bitte warten.",
      );
    } else if (form.matches("[data-reschedule-booking]")) {
      event.preventDefault();
      const item = findBooking(form.dataset.rescheduleBooking);
      if (!item) return;
      const newDate = $("[name='date']", form).value;
      const newTime = $("[name='time']", form).value;
      const parsed = parseLocalDate(newDate);
      const err = $("[data-error='date']", form);
      if (!newDate || !parsed || newDate < localDateString(new Date())) {
        if (err)
          err.textContent = "Bitte wählen Sie ein gültiges zukünftiges Datum.";
        $("[name='date']", form)?.setAttribute("aria-invalid", "true");
        return;
      }
      if (
        parsed.getDay() === 0 ||
        data.hours[(parsed.getDay() + 6) % 7]?.closed ||
        closedDateEntry(localDateString(parsed))
      ) {
        if (err)
          err.textContent =
            "An diesem Tag ist die Werkstatt geschlossen. Bitte wählen Sie einen anderen Tag.";
        $("[name='date']", form)?.setAttribute("aria-invalid", "true");
        return;
      }
      if (
        !newTime ||
        !availableTimes(newDate).some((s) => s.time === newTime && s.available)
      ) {
        const timeErr = $("[data-error='time']", form);
        if (timeErr)
          timeErr.textContent = "Bitte wählen Sie eine freie Uhrzeit.";
        $("[name='time']", form)?.setAttribute("aria-invalid", "true");
        return;
      }
      const submitBtn = $("button[type='submit']", form);
      withSimulatedLoad(submitBtn, () => {
        item.date = newDate;
        item.time = newTime;
        item.startTime = newTime;
        item.endTime = addMinutesToTime(newTime, serviceMinutes(item.service));
        item.status = "Offen";
        addNotification(
          `Termin verschoben durch Kunde: ${item.firstName} ${item.lastName} auf ${formatDate(newDate, { day: "numeric", month: "short" })}, ${newTime} Uhr`,
          item.id,
        );
        saveData();
        closeModal(form);
        showToast(
          `Termin auf ${formatDate(newDate, { day: "numeric", month: "long" })} um ${newTime} Uhr verschoben.`,
        );
        renderCustomerAppointments();
        showCustomerView("appointments");
      });
    } else if (form.matches("[data-profile-form]")) {
      event.preventDefault();
      const formData = new FormData(form);
      const password = String(formData.get("password") || "");
      const email = String(formData.get("email") || "")
        .trim()
        .toLowerCase();
      const previousEmail = data.session?.email || data.profile?.email || email;
      const duplicate = data.users.some(
        (user) => user.email === email && user.email !== previousEmail,
      );
      let valid = true;
      ["firstName", "lastName", "phone"].forEach((name) => {
        if (setFieldError(form, name, workshopFieldMessage(form, name)))
          valid = false;
      });
      if (
        setFieldError(
          form,
          "email",
          workshopFieldMessage(form, "email") ||
            (duplicate
              ? "Für diese E-Mail-Adresse besteht bereits ein Konto. Bitte wählen Sie eine andere."
              : ""),
        )
      )
        valid = false;
      if (
        setFieldError(form, "password", workshopFieldMessage(form, "password"))
      )
        valid = false;
      if (!valid) {
        $("[aria-invalid='true']", form)?.focus();
        return;
      }
      $("[data-form-status]", form)?.remove();
      withSimulatedLoad(
        submitter,
        () => {
          data.profile = {
            ...data.profile,
            firstName: String(formData.get("firstName") || "").trim(),
            lastName: String(formData.get("lastName") || "").trim(),
            email,
            phone: String(formData.get("phone") || "").trim(),
            notifications: formData.get("notifications") === "on",
            ...(password
              ? { passwordUpdatedAt: new Date().toISOString() }
              : {}),
          };
          const user = data.users.find(
            (record) => record.email === previousEmail,
          );
          if (user) user.email = email;
          if (data.session?.role === "customer") data.session.email = email;
          data.bookings
            .filter((item) => item.email === previousEmail)
            .forEach((item) => {
              item.email = email;
            });
          saveData();
          const statusMsg = password
            ? "Profil gespeichert. Die Passwortänderung wurde in der Demo vorgemerkt."
            : "Ihr Profil wurde gespeichert.";
          setFormStatus(form, statusMsg);
          showToast(statusMsg);
        },
        undefined,
        "Profil wird gespeichert. Bitte warten.",
      );
    }
  }

  document.addEventListener("click", (event) => {
    const reject = event.target.closest("[data-confirm-reject]");
    if (reject) {
      const item = findBooking(reject.dataset.confirmReject);
      if (!item) return;
      return withSimulatedLoad(reject, () => {
        const wasConfirmed = item.status === "Bestätigt";
        item.status = "Abgelehnt";
        addNotification(
          `Termin ${wasConfirmed ? "abgesagt" : "abgelehnt"}: ${item.firstName} ${item.lastName}. Kundenbenachrichtigung vorgemerkt (Demo).`,
          item.id,
        );
        saveData();
        closeModal(reject);
        const msg = `Termin ${wasConfirmed ? "abgesagt" : "abgelehnt"}. Die Benachrichtigung ist in der Demo vorgemerkt.`;
        showToast(msg);
        renderStaffView("detail", { id: item.id, feedback: msg });
      });
    }
    const complete = event.target.closest("[data-confirm-complete]");
    if (complete) {
      const item = findBooking(complete.dataset.confirmComplete);
      if (!item) return;
      return withSimulatedLoad(complete, () => {
        item.status = "Abgeschlossen";
        addNotification(
          `Termin abgeschlossen: ${item.firstName} ${item.lastName}`,
          item.id,
        );
        saveData();
        closeModal(complete);
        const msg = "Termin wurde abgeschlossen.";
        showToast(msg);
        renderStaffView("detail", { id: item.id, feedback: msg });
      });
    }
    const remove = event.target.closest("[data-confirm-delete]");
    if (remove) {
      const item = findBooking(remove.dataset.confirmDelete);
      if (!item || !canDelete(item)) return;
      return withSimulatedLoad(remove, () => {
        data.bookings = data.bookings.filter((record) => record.id !== item.id);
        data.notifications = data.notifications.filter(
          (record) => record.bookingId !== item.id,
        );
        saveData();
        closeModal(remove);
        const msg = `Termin von ${item.firstName} ${item.lastName} wurde gelöscht.`;
        showToast(msg);
        if (remove.dataset.deleteRole === "staff") {
          renderStaffView("appointments", { feedback: msg });
        } else {
          renderCustomerAppointments();
          renderCustomerVehicles();
          if (typeof showCustomerView === "function")
            showCustomerView("appointments");
        }
      });
    }
    const cancel = event.target.closest("[data-confirm-cancel]");
    if (cancel) {
      const item = findBooking(cancel.dataset.confirmCancel);
      if (!item) return;
      return withSimulatedLoad(cancel, () => {
        item.status = "Abgelehnt";
        addNotification(
          `Kundenabsage eingegangen: ${item.firstName} ${item.lastName}`,
          item.id,
        );
        saveData();
        closeModal(cancel);
        showToast("Ihre Absage wurde lokal gespeichert.");
        renderCustomerAppointments();
      });
    }
  });

  // UI/UX: Header zeigt auf allen Seiten (nicht nur bei der Buchung) den Anmeldestatus,
  // damit angemeldete Personen nicht erneut «Anmelden» sehen.
  function syncHeaderSession() {
    if (!data.session?.role || page === "portal" || page === "login") return;
    const link = $(".site-header .header-actions a[href*='login.html']");
    if (!link) return;
    const base = page === "home" ? "./pages/" : "./";
    const isStaff = data.session.role === "staff";
    link.href = `${base}termine.html#${isStaff ? "workshop" : "customer"}`;
    link.textContent = isStaff ? "Werkstatt" : "Mein Konto";
  }

  initFieldEnhancer();
  initAccessibility();
  syncHeaderSession();
  if (page === "home") initHome();
  if (page === "booking") initBooking();
  if (page === "login") initLogin();
  if (page === "portal") initPortal();
})();
