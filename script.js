"use strict";

const storageKey = "s10-contact-submissions";
const form = document.querySelector("#entry-form");
const tableRows = document.querySelector("#table-rows");

function loadSubmissions() {
    const saved = localStorage.getItem(storageKey);
    const submissions = saved === null ? [] : JSON.parse(saved);
    if (!Array.isArray(submissions)) {
        throw new TypeError("Saved contact submissions must be an array.");
    }
    return submissions;
}

if (form) {
    const formStatus = document.querySelector("#form-status");

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const rowData = Object.fromEntries(new FormData(form));
        rowData.submittedAt = new Date().toISOString();

        try {
            const submissions = loadSubmissions();
            submissions.push(rowData);
            localStorage.setItem(storageKey, JSON.stringify(submissions));
        } catch (error) {
            formStatus.textContent = "Your message could not be saved in this browser. Please try again.";
            return;
        }

        form.reset();
        formStatus.textContent = "Thank you for your message!";
    });
}

if (tableRows) {
    const table = tableRows.closest("table");
    const columns = table.querySelectorAll("thead th[data-field]");
    const clearButton = document.querySelector("#clear-table");
    const tableStatus = document.querySelector("#table-status");

    function renderSubmissions(submissions) {
        tableRows.replaceChildren();
        for (const submission of submissions) {
            const row = tableRows.insertRow();
            for (const column of columns) {
                const cell = row.insertCell();
                cell.textContent = submission[column.dataset.field] ?? "";
            }
        }
    }

    try {
        const submissions = loadSubmissions();
        renderSubmissions(submissions);
        if (submissions.length === 0) {
            tableStatus.textContent = "No submissions yet.";
        }
    } catch (error) {
        tableStatus.textContent = "The saved submissions could not be loaded.";
    }

    clearButton.addEventListener("click", () => {
        try {
            localStorage.removeItem(storageKey);
        } catch (error) {
            tableStatus.textContent = "The saved submissions could not be cleared.";
            return;
        }

        tableRows.replaceChildren();
        tableStatus.textContent = "All submissions cleared.";
    });
}
