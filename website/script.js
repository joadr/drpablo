const bookingLinks = document.querySelectorAll("[data-booking-link]");
const analyticsNote = document.getElementById("analytics-note");
const themeToggle = document.getElementById("theme-toggle");
const testimonialForm = document.getElementById("testimonial-form");
const testimonialStatus = document.getElementById("testimonial-status");
const testimonialToggle = document.getElementById("testimonial-toggle");
const testimonialPanel = document.getElementById("testimonial-panel");
const testimonialClinic = document.getElementById("testimonial-clinic");
const testimonialOtherClinicGroup = document.getElementById("testimonial-other-clinic-group");
const testimonialOtherClinic = document.getElementById("testimonial-other-clinic");
const themeStorageKey = "drpablo-theme";
const preferredDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    if (themeToggle) {
        const isDark = theme === "dark";
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.textContent = isDark ? "Modo claro" : "Modo oscuro";
    }
}

function getInitialTheme() {
    const storedTheme = window.localStorage.getItem(themeStorageKey);
    if (storedTheme === "light" || storedTheme === "dark") {
        return storedTheme;
    }

    return preferredDark ? "dark" : "light";
}

function setTheme(theme) {
    window.localStorage.setItem(themeStorageKey, theme);
    applyTheme(theme);
}

function pushTrackingEvent(payload) {
    if (typeof window.dataLayer !== "undefined" && Array.isArray(window.dataLayer)) {
        window.dataLayer.push(payload);
    }

    if (typeof window.gtag === "function") {
        window.gtag("event", payload.event, payload);
    }
}

function trackBookingClick(clinic, href) {
    const clinicName = clinic === "davila" ? "Clínica Dávila" : "Clínica Las Condes";

    pushTrackingEvent({
        event: "booking_click",
        booking_clinic: clinic,
        booking_clinic_name: clinicName,
        booking_destination_url: href,
        booking_partner: clinic,
        booking_label: clinicName,
        analytics_targets: ["ga4", "google_ads"]
    });

    console.log("booking_click", { clinic, href });
}

applyTheme(getInitialTheme());

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        setTheme(nextTheme);
    });
}

bookingLinks.forEach((link) => {
    link.addEventListener("click", () => {
        const clinic = link.dataset.bookingLink;
        const href = link.href;

        trackBookingClick(clinic, href);

        if (analyticsNote) {
            const clinicName = clinic === "davila" ? "Clínica Dávila" : "Clínica Las Condes";
            analyticsNote.textContent = `Clic registrado para ${clinicName}. Puedes usar este evento en GA4, GTM y Google Ads.`;
        }
    });
});


if (testimonialClinic && testimonialOtherClinicGroup && testimonialOtherClinic) {
    const syncOtherClinicField = () => {
        const showOther = testimonialClinic.value === "Otro";
        testimonialOtherClinicGroup.hidden = !showOther;
        testimonialOtherClinic.required = showOther;
        if (!showOther) {
            testimonialOtherClinic.value = "";
        }
    };

    testimonialClinic.addEventListener("change", syncOtherClinicField);
    syncOtherClinicField();
}


if (testimonialClinic && testimonialOtherClinicGroup && testimonialOtherClinic) {
    const syncOtherClinicField = () => {
        const showOther = testimonialClinic.value === "Otro";
        testimonialOtherClinicGroup.hidden = !showOther;
        testimonialOtherClinic.required = showOther;
        if (!showOther) {
            testimonialOtherClinic.value = "";
        }
    };

    testimonialClinic.addEventListener("change", syncOtherClinicField);
    syncOtherClinicField();
}

if (testimonialToggle && testimonialPanel) {
    testimonialToggle.addEventListener("click", () => {
        const expanded = testimonialToggle.getAttribute("aria-expanded") === "true";
        testimonialToggle.setAttribute("aria-expanded", String(!expanded));
        testimonialPanel.hidden = expanded;
        testimonialToggle.textContent = expanded ? "Mostrar formulario" : "Ocultar formulario";
    });
}

if (testimonialForm) {
    testimonialForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!testimonialStatus) return;

        const formData = new FormData(testimonialForm);
        const payload = {
            name: String(formData.get("name") || "").trim(),
            clinic: String(formData.get("clinic") || "").trim(),
            otherClinic: String(formData.get("otherClinic") || "").trim(),
            rating: Number(formData.get("rating") || 0),
            review: String(formData.get("review") || "").trim(),
            consent: formData.get("consent") === "on",
            source: "website",
        };

        if (!payload.name || !payload.review || !payload.consent || !payload.clinic || !payload.rating || (payload.clinic === "Otro" && !payload.otherClinic)) {
            testimonialStatus.textContent = "Por favor completa todos los campos antes de enviar tu testimonio.";
            testimonialStatus.classList.remove("is-success");
            testimonialStatus.classList.add("is-error");
            return;
        }

        try {
            const response = await fetch("https://n8n.recursivity.cl/webhook/drpablo-reviews", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`Webhook responded with ${response.status}`);
            }

            testimonialForm.reset();
            testimonialStatus.textContent = "Gracias. Tu testimonio fue enviado para revisión y quedará pendiente de publicación.";
            testimonialStatus.classList.remove("is-error");
            testimonialStatus.classList.add("is-success");
        } catch (error) {
            console.error("testimonial_submit_error", error);
            testimonialStatus.textContent = "No se pudo enviar el testimonio en este momento. Intenta nuevamente más tarde.";
            testimonialStatus.classList.remove("is-success");
            testimonialStatus.classList.add("is-error");
        }
    });
}
