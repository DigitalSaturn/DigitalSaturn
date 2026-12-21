
/* ==========================================================================
   Digital Saturn - Dione Platform Download Form
   Backend: Existing Cloudflare Worker
   Contract: { name, email, message } -> { success: true }
   ========================================================================== */

const WORKER_URL =
    "https://ds-form-api.officialdigitalsaturn.workers.dev/";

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

        // Keep the download URL synchronized with the published release.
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
       Form submission - original backend contract preserved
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
            console.error("Dione form: One or more required fields are missing.");
            alert("Form configuration error. Please contact support.");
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
            const response = await fetch(WORKER_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            let result;

            try {
                result = await response.json();
            } catch {
                throw new Error("Invalid response from server.");
            }

            if (!response.ok || !result || result.success !== true) {
                throw new Error(
                    result?.error || "Submission failed."
                );
            }

            // Successful submission: reveal the download card.
            showDownload(data.name);

        } catch (error) {
            console.error("Dione form submission error:", error);

            alert(
                "Something went wrong while submitting your information. Please try again."
            );

            if (button) {
                button.disabled = false;
                button.textContent =
                    button.dataset.originalText || "Submit";
            }
        }
    });
}
