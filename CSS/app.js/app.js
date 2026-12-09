
function scrollToBooking() {
    const bookingForm = document.getElementById("booking");

    if (bookingForm) {
        bookingForm.scrollIntoView({
            behavior: "smooth"
        });

        showToast("Redirecting to booking form!");
    }
}
