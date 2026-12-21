/* ==========================================================================
   Dione download form (download/downloaddione.html)
   The backend contract is unchanged: the same Cloudflare Worker receives
   { name, email, message } as JSON and answers with { success: true }.
   Two differences from the old script:
   1. The detected operating system is prepended to the message field.
   2. On success the page no longer redirects to Google. It hides the form
      and reveals the download card (#downloadReady) instead.
   ========================================================================== */

const WORKER_URL = "https://ds-form-api.officialdigitalsaturn.workers.dev";

const form = document.getElementById("contactForm");

/* --------------------------------------------------------------------------
   Operating system detection (attached to the message field)
   -------------------------------------------------------------------------- */

function detectOperatingSystem() {
    const ua = navigator.userAgent || "";
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";

    // Windows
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
    if (/Windows/i.test(ua) || /Win/i.test(platform)) return "Windows";

    // Android
    const android = ua.match(/Android\s+([\d.]+)/i);
    if (android) return `Android ${android[1]}`;

    // iPhone / iPad / iPod
    const ios = ua.match(/(?:iPhone|iPad|iPod).*?OS\s+([\d_]+)/i);
    if (ios) return `iOS ${ios[1].replace(/_/g, ".")}`;

    // macOS
    if (/Mac OS X|Macintosh/i.test(ua) || /Mac/i.test(platform)) {
        const mac = ua.match(/Mac OS X\s+([\d_]+)/i);
        return mac ? `macOS ${mac[1].replace(/_/g, ".")}` : "macOS";
    }

    // ChromeOS
    if (/CrOS/i.test(ua)) return "ChromeOS";

    // Linux
    if (/Linux/i.test(ua) || /Linux/i.test(platform)) return "Linux";

    return "Unknown OS";
}

const detectedOS = detectOperatingSystem();

const osBadge = document.getElementById("osBadge");
if (osBadge) osBadge.textContent = `OS: ${detectedOS}`;

/* --------------------------------------------------------------------------
   Success state: show the download link instead of redirecting
   -------------------------------------------------------------------------- */

function showDownload(name) {
    const formCard = document.getElementById("formCard");
    const downloadReady = document.getElementById("downloadReady");
    const statusEl = document.getElementById("status");
    const successName = document.getElementById("successName");
    const successHeading = document.getElementById("successHeading");

    if (statusEl) statusEl.textContent = "Submitted successfully.";

    if (successName) successName.textContent = name || "there";

    if (formCard) formCard.hidden = true;

    if (downloadReady) {
        downloadReady.hidden = false;
        downloadReady.classList.add("is-visible");

        downloadReady.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "center"
        });

        successHeading?.focus({ preventScroll: true });
    }
}

/* --------------------------------------------------------------------------
   Submit: same request to the same worker, only the success branch changed
   -------------------------------------------------------------------------- */

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;

    const data = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        // OS information and the user's message share the same backend field.
        message: `OS: ${detectedOS}\n\n${document.getElementById("message").value.trim()}`
    };

    try {
        const response = await fetch(WORKER_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Submission failed");
        }

        // ✅ Success: reveal the download link instead of going to Google.
        // The link itself lives in downloaddione.html (#downloadLink).
        showDownload(data.name);

    } catch (error) {
        console.error(error);
        alert("Something went wrong. Please try again.");
        button.disabled = false;
    }
});
