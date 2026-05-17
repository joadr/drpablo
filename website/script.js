const bookingLinks = document.querySelectorAll("[data-booking-link]");
const analyticsNote = document.getElementById("analytics-note");
const themeToggle = document.getElementById("theme-toggle");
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


