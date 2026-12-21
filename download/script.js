
/* =================================
   GITHUB DATABASE CONFIGURATION
================================= */

const GITHUB_CONFIG = {

    username: "DigitalSaturn",

    repository: "DigitalSaturn",

    branch: "main",

    token: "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",

    filePath: "database/submissions.json"

};


/* =================================
   DATABASE API
================================= */

const DATABASE_URL =
    `https://api.github.com/repos/${GITHUB_CONFIG.username}/${GITHUB_CONFIG.repository}/contents/${GITHUB_CONFIG.filePath}`;


/* =================================
   ENCODING / DECODING
================================= */

function encodeBase64(text) {

    const bytes = new TextEncoder().encode(text);

    let binary = "";

    bytes.forEach(byte => {
        binary += String.fromCharCode(byte);
    });

    return btoa(binary);
}


function decodeBase64(base64) {

    const binary = atob(base64.replace(/\s/g, ""));

    const bytes = Uint8Array.from(binary, char =>
        char.charCodeAt(0)
    );

    return new TextDecoder().decode(bytes);
}


/* =================================
   GITHUB REQUEST HEADERS
================================= */

function getHeaders() {

    return {
        "Accept": "application/vnd.github+json",

        "Authorization": `Bearer ${GITHUB_CONFIG.token}`,

        "X-GitHub-Api-Version": "2022-11-28",

        "Content-Type": "application/json"
    };

}


/* =================================
   READ DATABASE
================================= */

async function readDatabase() {

    const response = await fetch(DATABASE_URL, {

        method: "GET",

        headers: getHeaders(),

        cache: "no-store"

    });


    if (!response.ok) {

        throw new Error(
            "Database read failed: " + response.status
        );

    }


    const file = await response.json();

    const content = decodeBase64(file.content);

    return {

        data: JSON.parse(content),

        sha: file.sha

    };

}


/* =================================
   SAVE DATABASE
================================= */

async function saveDatabase(data, sha) {

    const content = JSON.stringify(data, null, 2);

    const encodedContent = encodeBase64(content);


    const response = await fetch(DATABASE_URL, {

        method: "PUT",

        headers: getHeaders(),

        body: JSON.stringify({

            message: "New form submission",

            content: encodedContent,

            sha: sha,

            branch: GITHUB_CONFIG.branch

        })

    });


    if (response.status === 409 || response.status === 422) {

        throw new Error(
            "Database conflict. Please try again."
        );

    }


    if (!response.ok) {

        const error = await response.json();

        throw new Error(
            error.message || "Database save failed"
        );

    }


    return await response.json();

}


/* =================================
   ADD NEW RECORD
================================= */

async function addSubmission(userData) {

    // Read existing database
    const database = await readDatabase();


    // Create new record
    const newRecord = {

        id: crypto.randomUUID(),

        name: userData.name,

        email: userData.email,

        message: userData.message,

        created_at: new Date().toISOString()

    };


    // Add record
    database.data.submissions.push(newRecord);


    // Save updated database
    await saveDatabase(
        database.data,
        database.sha
    );


    return newRecord;

}


/* =================================
   FORM HANDLER
================================= */

const form = document.getElementById("contactForm");

const statusElement = document.getElementById("status");

const submitButton = document.getElementById("submitBtn");


form.addEventListener("submit", async function(event) {

    event.preventDefault();


    submitButton.disabled = true;

    statusElement.textContent = "Saving data...";


    const userData = {

        name: document.getElementById("name").value.trim(),

        email: document.getElementById("email").value.trim(),

        message: document.getElementById("message").value.trim()

    };


    try {

        // Validate empty fields
        if (
            !userData.name ||
            !userData.email ||
            !userData.message
        ) {

            throw new Error("Please fill all fields.");

        }


        // Save to GitHub
        await addSubmission(userData);


        // Success
        statusElement.textContent = "Data saved successfully!";


        // Redirect to Google
        window.location.href = "https://www.google.com";


    }

    catch(error) {

        console.error(error);

        statusElement.textContent =
            "Error: " + error.message;

        submitButton.disabled = false;

    }

});
