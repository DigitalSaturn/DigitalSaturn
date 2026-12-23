
/* ==========================================================================
   DIGITAL SATURN — DIONE PLATFORM DOWNLOAD FORM
   Backend: Google Apps Script + Google Sheets
   Contract: { name, email, message } -> { success: true }
   ========================================================================== */

// Replace with your deployed Google Apps Script Web App URL.
const API_URL = "https://script.google.com/macros/s/AKfycbwcGTn26_nLhf0arhF7Hazg2n-6XyAn6r_Q7PNzxaxpE7HWSMmZoGhSQmHmOIYeCsJz/exec";

const DOWNLOAD_URL =
    "https://github.com/DigitalSaturn/DionePlatform/releases/download/V1.0.0/DigitalSaturn-DionePlatform-1.0.0.rar";

const form = document.getElementById("contactForm");

if (!form) {
    console.error("Dione form: #contactForm was not found.");
} else {

    /* ----------------------------------------------------------------------
       Operating system detection
       ---------------------------------------------------------------------- */

    function detectOperatingSystem() {
        const ua = navigator.userAgent || "";

        const platform =
            navigator.userAgentData?.platform ||
            navigator.platform ||
            "";

        const windows = ua.match(/Windows NT\s+([\d.]+)/i);

        if (windows) {
            switch (windows[1]) {
                case "10.0": return "Windows 10/11";
                case "6.3": return "Windows 8.1";
                case "6.2": return "Windows 8";
                case "6.1": return "Windows 7";
                default: return `Windows NT ${windows[1]}`;
            }
        }

        if (/Windows/i.test(ua) || /Win/i.test(platform))
            return "Windows";

        const android = ua.match(/Android\s+([\d.]+)/i);

        if (android)
            return `Android ${android[1]}`;

        const ios = ua.match(/(?:iPhone|iPad|iPod).*?OS\s+([\d_]+)/i);

        if (ios)
            return `iOS ${ios[1].replace(/_/g, ".")}`;

        if (/CrOS/i.test(ua))
            return "ChromeOS";

        if (/Mac OS X|Macintosh/i.test(ua) || /Mac/i.test(platform)) {
            const mac = ua.match(/Mac OS X\s+([\d_]+)/i);

            return mac
                ? `macOS ${mac[1].replace(/_/g, ".")}`
                : "macOS";
        }

        if (/Linux/i.test(ua) || /Linux/i.test(platform))
            return "Linux";

        return "Unknown OS";
    }

    const detectedOS = detectOperatingSystem();

    const osBadge = document.getElementById("osBadge");

    if (osBadge)
        osBadge.textContent = `OS: ${detectedOS}`;


    /* ----------------------------------------------------------------------
       Download success state
       ---------------------------------------------------------------------- */

    function showDownload(name) {
        const formCard = document.getElementById("formCard");
        const downloadReady = document.getElementById("downloadReady");
        const successName = document.getElementById("successName");
        const successHeading = document.getElementById("successHeading");
        const downloadLink = document.getElementById("downloadLink");

        if (successName)
            successName.textContent = name || "there";

        if (downloadLink)
            downloadLink.href = DOWNLOAD_URL;

        if (formCard)
            formCard.hidden = true;

        if (downloadReady) {
            downloadReady.hidden = false;
            downloadReady.classList.add("is-visible");

            downloadReady.scrollIntoView({
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth",
                block: "center"
            });

            successHeading?.focus({ preventScroll: true });
        }
    }


    /* ----------------------------------------------------------------------
       Form submission — Google Apps Script
       ---------------------------------------------------------------------- */

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = form.querySelector(
            'button[type="submit"], #submitBtn'
        );

        const nameField = document.getElementById("name");
        const emailField = document.getElementById("email");
        const messageField = document.getElementById("message");

        if (!nameField || !emailField || !messageField) {
            console.error(
                "Dione form: One or more required fields are missing."
            );

            alert("Form configuration error. Please contact support.");
            return;
        }

        if (!API_URL || API_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL") {
            alert("Database API is not configured.");
            return;
        }

        if (button) {
            button.disabled = true;
            button.dataset.originalText = button.textContent;
            button.textContent = "Please wait...";
        }

        const data = {
            name: nameField.value.trim(),
            email: emailField.value.trim(),
            message: `OS: ${detectedOS}\n\n${messageField.value.trim()}`
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "text/plain;charset=UTF-8"
                },
                body: JSON.stringify(data)
            });

            /*
             * no-cors produces an opaque response.
             * The browser cannot inspect Google's JSON response,
             * HTTP status, or server-side errors.
             *
             * A resolved fetch means the browser completed the request,
             * NOT that Google Sheets definitely saved the submission.
             */

            showDownload(data.name);

        } catch (error) {
            console.error(
                "Dione form submission error:",
                error
            );

            alert(
                "Submission Error: Unable to contact the database. Please try again."
            );

            if (button) {
                button.disabled = false;
                button.textContent =
                    button.dataset.originalText || "Submit";
            }
        }
    });

}
