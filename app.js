function showToast(message, duration = 3000) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timeoutId);
    showToast.timeoutId = setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}

const standPrices = {
    "General Stand": 1500,
    "Premium Stand": 2800,
    "VIP Stand": 4500
};

function updateBookingSummary() {
    const match = document.getElementById("match");
    const stand = document.querySelector("#stand");
    const ticketInput = document.querySelector("#ticket");
    const summary = document.getElementById("bookingSummary");

    if (!match || !stand || !ticketInput || !summary) {
        return;
    }

    const selectedMatch = match.value;
    const selectedStand = stand.value;
    const ticketCount = Number(ticketInput.value);

    if (!selectedMatch) {
        summary.textContent = "Choose a sample matchup to preview your selection.";
        return;
    }

    if (!standPrices[selectedStand] || !Number.isInteger(ticketCount) || ticketCount < 1 || ticketCount > 5) {
        summary.textContent = "Choose a valid stand and ticket quantity from 1 to 5.";
        return;
    }

    const total = standPrices[selectedStand] * ticketCount;
    summary.innerHTML = `<strong>${selectedMatch}</strong><br>${ticketCount} ${ticketCount > 1 ? "tickets" : "ticket"} · ${selectedStand}<br><strong>Demo total: ₹${total.toLocaleString("en-IN")}</strong>`;
}

const summaryForm = document.getElementById("bookingForm");

if (summaryForm) {
    const matchSelect = summaryForm.querySelector("#match");
    const standSelect = summaryForm.querySelector("#stand");
    const ticketInput = summaryForm.querySelector("#ticket");

    [matchSelect, standSelect, ticketInput].forEach((control) => {
        if (!control) {
            throw new Error("Booking summary controls are missing from the booking form.");
        }

        control.addEventListener("change", () => {
            updateBookingSummary();
            showToast("Booking summary updated.");
        });
    });

    ticketInput.addEventListener("input", () => {
        updateBookingSummary();
        showToast("Booking summary updated.");
    });

    updateBookingSummary();
}

const scheduleGrid = document.getElementById("fixtureGrid");
const bookingSection = document.getElementById("booking");

if (scheduleGrid && bookingSection) {
    scheduleGrid.addEventListener("click", (event) => {
        const fixture = event.target.closest(".fixture-card");

        if (!fixture) {
            return;
        }

        bookingSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`${fixture.dataset.match} selected. Complete your demo booking.`);
    });
}
