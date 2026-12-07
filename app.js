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
