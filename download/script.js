
const WORKER_URL = "https://ds-form-api.officialdigitalsaturn.workers.dev";

const form = document.getElementById("submissionForm");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;

  const data = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    message: document.getElementById("message").value.trim()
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

    window.location.href = "https://www.google.com";

  } catch (error) {
    console.error(error);
    alert("ثبت اطلاعات ناموفق بود. دوباره تلاش کنید.");
    button.disabled = false;
  }
});
