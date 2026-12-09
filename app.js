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

function updateBookingSummary(form = document.querySelector("#bookingForm, #ticketBookingForm")) {
    if (!form) {
        return;
    }

    const match = form.querySelector("#match");
    const stand = form.querySelector("#stand");
    const ticketInput = form.querySelector("#ticket, #ticketCount");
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

    const pricePerTicket = standPrices[selectedStand];
    const total = pricePerTicket * ticketCount;
    summary.innerHTML = `<strong>${selectedMatch}</strong><br>${ticketCount} ${ticketCount > 1 ? "tickets" : "ticket"} · ${selectedStand}<br>₹${pricePerTicket.toLocaleString("en-IN")} each × ${ticketCount}<br><strong>Estimated total: ₹${total.toLocaleString("en-IN")}</strong>`;
}

const summaryForm = document.querySelector("#bookingForm, #ticketBookingForm");

if (summaryForm) {
    const matchSelect = summaryForm.querySelector("#match");
    const standSelect = summaryForm.querySelector("#stand");
    const ticketInput = summaryForm.querySelector("#ticket, #ticketCount");

    [matchSelect, standSelect, ticketInput].forEach((control) => {
        if (!control) {
            throw new Error("Booking summary controls are missing from the booking form.");
        }

        control.addEventListener("change", () => {
            updateBookingSummary(summaryForm);
            showToast("Booking summary updated.");
        });
    });

    ticketInput.addEventListener("input", () => {
        updateBookingSummary(summaryForm);
        showToast("Booking summary updated.");
    });

    summaryForm.addEventListener("reset", () => {
        setTimeout(() => updateBookingSummary(summaryForm), 0);
    });

    updateBookingSummary(summaryForm);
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

const primaryNavigation = document.querySelector("header nav");
const menuToggle = document.querySelector(".menu-toggle");

if (primaryNavigation && menuToggle) {
    const closeMenu = () => {
        primaryNavigation.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
    };

    menuToggle.addEventListener("click", () => {
        const isOpen = primaryNavigation.classList.toggle("menu-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    primaryNavigation.querySelectorAll(".nav-links a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 640) {
            closeMenu();
        }
    });
}

if (scheduleGrid) {
    const teamFilter = document.getElementById("teamFilter");
    const emptySchedule = document.getElementById("emptySchedule");
    const viewButtons = document.querySelectorAll(".view-button");

    if (teamFilter && emptySchedule) {
        teamFilter.addEventListener("change", () => {
            let visibleMatches = 0;

            scheduleGrid.querySelectorAll(".fixture-card").forEach((card) => {
                const matchTeams = card.dataset.match.split(" vs ");
                const shouldShow = teamFilter.value === "all" || matchTeams.includes(teamFilter.value);
                card.hidden = !shouldShow;
                visibleMatches += Number(shouldShow);
            });

            emptySchedule.hidden = visibleMatches > 0;
        });
    }

    viewButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const isListView = button.dataset.view === "list";
            scheduleGrid.classList.toggle("is-list", isListView);

            viewButtons.forEach((viewButton) => {
                const isActive = viewButton === button;
                viewButton.classList.toggle("is-active", isActive);
                viewButton.setAttribute("aria-pressed", String(isActive));
            });
        });
    });
}


if (document.getElementById('fixtureGrid')) {
    (() => {
        const matchData = {
            "RCB vs MI": { home: "Royal Challengers Bengaluru", away: "Mumbai Indians", date: "Apr 10, 2027 · sample", time: "7:30 PM IST", venue: "M. Chinnaswamy Stadium", city: "Bengaluru" },
            "CSK vs KKR": { home: "Chennai Super Kings", away: "Kolkata Knight Riders", date: "Apr 11, 2027 · sample", time: "7:30 PM IST", venue: "M. A. Chidambaram Stadium", city: "Chennai" },
            "RR vs SRH": { home: "Rajasthan Royals", away: "Sunrisers Hyderabad", date: "Apr 12, 2027 · sample", time: "3:30 PM IST", venue: "Sawai Mansingh Stadium", city: "Jaipur" },
            "SRH vs CSK": { home: "Sunrisers Hyderabad", away: "Chennai Super Kings", date: "Apr 14, 2027 · sample", time: "7:30 PM IST", venue: "Rajiv Gandhi International Stadium", city: "Hyderabad" },
            "KKR vs RCB": { home: "Kolkata Knight Riders", away: "Royal Challengers Bengaluru", date: "Apr 15, 2027 · sample", time: "7:30 PM IST", venue: "Eden Gardens", city: "Kolkata" },
            "MI vs RR": { home: "Mumbai Indians", away: "Rajasthan Royals", date: "Apr 16, 2027 · sample", time: "7:30 PM IST", venue: "Wankhede Stadium", city: "Mumbai" }
        };

        const teamColors = {
            CSK: "#f2b51d",
            MI: "#1687ff",
            RCB: "#ed334e",
            KKR: "#a77bff",
            SRH: "#ff812e",
            DC: "#47a8ff",
            RR: "#ef63a4",
            PBKS: "#e94b57"
        };

        const teamLogoPaths = {
            CSK: "M24 4 29 17 43 18 32 27 36 41 24 33 12 41 16 27 5 18 19 17Z",
            MI: "M24 5C16 15 12 20 12 27a12 12 0 0 0 24 0c0-7-4-12-12-22Z",
            RCB: "M24 5 29 15 40 11 36 23 43 30 31 32 29 43 21 35 10 40 13 28 5 21 17 18Z",
            KKR: "M11 35 15 12 24 19 33 12 37 35 24 42Z",
            SRH: "M24 5c4 8 11 13 9 23a10 10 0 0 1-19 0c0-5 3-9 6-13 0 5 2 7 4 8 3-5 2-11 0-18Z",
            DC: "M7 12h19l15 12-15 12H7l12-12Z",
            RR: "M8 35V15l9 8 7-13 7 13 9-8v20Z",
            PBKS: "M8 35 17 15l7 10 7-10 9 20Z"
        };

        const matchPhoto = {
            src: "assets/matches/night-cricket-match.jpg",
            alt: "Night cricket match at a packed professional stadium",
            caption: "PRO MATCHDAY ATMOSPHERE",
            position: "62%"
        };

        const rcbCelebrationPhoto = {
            src: "assets/matches/stadium-fireworks.jpg",
            alt: "Colorful fireworks above a packed stadium at night",
            caption: "RCB-INSPIRED CELEBRATION",
            position: "52%"
        };

        const teamData = [
            { name: "Chennai Super Kings", code: "CSK", city: "Chennai" },
            { name: "Mumbai Indians", code: "MI", city: "Mumbai" },
            { name: "Royal Challengers Bengaluru", code: "RCB", city: "Bengaluru" },
            { name: "Kolkata Knight Riders", code: "KKR", city: "Kolkata" },
            { name: "Sunrisers Hyderabad", code: "SRH", city: "Hyderabad" },
            { name: "Delhi Capitals", code: "DC", city: "Delhi" },
            { name: "Rajasthan Royals", code: "RR", city: "Jaipur" },
            { name: "Punjab Kings", code: "PBKS", city: "New Chandigarh" },
            { name: "Gujarat Titans", code: "GT", city: "Ahmedabad" },
            { name: "Lucknow Super Giants", code: "LSG", city: "Lucknow" }
        ];

        const chosenMatch = document.getElementById("match");
        const matchDetails = document.getElementById("matchDetails");
        const bookingForm = document.getElementById("bookingForm");
        const bookingSummary = document.getElementById("bookingSummary");
        const myBookingsList = document.getElementById("my-bookings-list");
        const fixtureGrid = document.getElementById("fixtureGrid");
        const teamGrid = document.getElementById("teamGrid");

        function showMatch() {
            const selectedMatch = chosenMatch.value;

            if (!selectedMatch || !matchData[selectedMatch]) {
                matchDetails.textContent = "Choose one of the sample matchups above to see its details.";
                updateBookingSummary();
                return;
            }

            const details = matchData[selectedMatch];
            matchDetails.textContent = `${selectedMatch} · ${details.date} · ${details.time} · ${details.venue}, ${details.city}`;
            document.querySelectorAll(".fixture-card").forEach((card) => {
                card.classList.toggle("selected", card.dataset.match === selectedMatch);
                card.setAttribute("aria-pressed", String(card.dataset.match === selectedMatch));
            });
            updateBookingSummary();
        }

        function renderFixtureCards() {
            Object.entries(matchData).forEach(([matchName, match], index) => {
                const [homeCode, awayCode] = matchName.split(" vs ");
                const photo = homeCode === "RCB" || awayCode === "RCB" ? rcbCelebrationPhoto : matchPhoto;
                const card = document.createElement("button");
                card.type = "button";
                card.className = "fixture-card";
                card.dataset.match = matchName;
                card.setAttribute("aria-pressed", "false");
                card.style.setProperty("--home-color", teamColors[homeCode]);
                card.style.setProperty("--away-color", teamColors[awayCode]);
                card.style.setProperty("--photo-position", photo.position);
                card.innerHTML = `
                    <span class="fixture-photo"><img src="${photo.src}" alt="${photo.alt}" loading="lazy"><span class="fixture-photo-caption">${photo.caption}</span></span>
                    <span class="fixture-topline"><span>UPCOMING SAMPLE MATCH ${String(index + 1).padStart(2, "0")}</span><span class="sample-dot">SAMPLE</span></span>
                    <span class="matchup">
                        <span class="team-side"><span class="team-emblem" style="--team-color: ${teamColors[homeCode]}" aria-hidden="true"><svg class="team-emblem-icon" viewBox="0 0 48 48"><path d="${teamLogoPaths[homeCode]}"></path></svg><strong>${homeCode}</strong></span><strong>${match.home}</strong><small>${homeCode}</small></span>
                        <span class="versus">VS</span>
                        <span class="team-side"><span class="team-emblem" style="--team-color: ${teamColors[awayCode]}" aria-hidden="true"><svg class="team-emblem-icon" viewBox="0 0 48 48"><path d="${teamLogoPaths[awayCode]}"></path></svg><strong>${awayCode}</strong></span><strong>${match.away}</strong><small>${awayCode}</small></span>
                    </span>
                    <span class="match-meta"><span><i>◷</i><span><strong>${match.date}</strong><small>${match.time}</small></span></span><span><i>⌖</i><span><strong>${match.venue}</strong><small>${match.city}</small></span></span></span>
                    <span class="fixture-bottom"><span class="fixture-prices"><strong>Ticket prices / ticket</strong><small>General ₹1,500 · Premium ₹2,800 · VIP ₹4,500</small></span><span class="fixture-link">Book tickets ↗</span></span>
                `;

                card.addEventListener("click", () => {
                    chosenMatch.value = matchName;
                    showMatch();
                });

                fixtureGrid.appendChild(card);
            });
        }

        function renderTeams() {
            teamData.forEach((team) => {
                const card = document.createElement("article");
                card.className = "team-card";
                card.innerHTML = `<span class="team-card-code">${team.code}</span><span class="team-card-star" aria-hidden="true">✦</span><span class="team-card-emblem">${team.code}</span><h3>${team.name}</h3><p>${team.city}</p>`;
                const button = document.createElement("button");
                button.type = "button";
                button.className = "team-select";
                button.textContent = "View sample match ↗";
                button.addEventListener("click", () => {
                    const match = Object.keys(matchData).find((matchName) => {
                        const fixture = matchData[matchName];
                        return fixture.home === team.name || fixture.away === team.name;
                    });
                    if (match) {
                        chosenMatch.value = match;
                        showMatch();
                        document.getElementById("matches").scrollIntoView({ behavior: "smooth" });
                    } else {
                        matchDetails.textContent = `No sample match for ${team.name} is listed yet.`;
                        document.getElementById("matches").scrollIntoView({ behavior: "smooth" });
                    }
                });
                card.appendChild(button);
                teamGrid.appendChild(card);
            });
        }

        document.getElementById("viewMatchBtn").addEventListener("click", (event) => {
            if (!chosenMatch.value) {
                event.preventDefault();
                showMatch();
            }
        });
        chosenMatch.addEventListener("change", showMatch);

        function renderBookings() {
            let bookings;
            try {
                bookings = JSON.parse(localStorage.getItem("ipl-bookings") || "[]");
            } catch (error) {
                myBookingsList.textContent = "Saved bookings could not be read in this browser.";
                console.error("Could not read saved demo bookings.", error);
                return;
            }

            if (!bookings.length) {
                myBookingsList.innerHTML = "<li>No demo bookings yet. Your saved previews will appear here.</li>";
                return;
            }

            myBookingsList.replaceChildren();
            bookings.forEach((booking) => {
                const item = document.createElement("li");
                item.textContent = `${booking.name} · ${booking.ticketCount} ${booking.ticketCount > 1 ? "tickets" : "ticket"} for ${booking.match} · ${booking.stand} · Demo only`;
                myBookingsList.appendChild(item);
            });
        }

        bookingForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const formData = new FormData(bookingForm);
            const name = String(formData.get("name") || "").trim();
            const email = String(formData.get("email") || "").trim();
            const phone = String(formData.get("phone") || "").trim();
            const ticketCount = Number(formData.get("ticket"));
            const stand = String(formData.get("stand") || "");
            const match = chosenMatch.value;

            if (!match || !matchData[match]) {
                bookingSummary.textContent = "Please select a sample match before continuing.";
                return;
            }

            if (!name || !email || !phone || !standPrices[stand] || !Number.isInteger(ticketCount) || ticketCount < 1 || ticketCount > 5) {
                bookingSummary.textContent = "Please check your details and select a valid ticket quantity and stand.";
                return;
            }

            const booking = {
                name,
                email,
                phone,
                ticketCount,
                stand,
                match
            };

            let bookings;
            try {
                bookings = JSON.parse(localStorage.getItem("ipl-bookings") || "[]");
                bookings.unshift(booking);
                localStorage.setItem("ipl-bookings", JSON.stringify(bookings));
            } catch (error) {
                bookingSummary.textContent = "Your demo booking could not be saved in this browser. Check storage permissions and try again.";
                console.error("Could not save demo booking.", error);
                return;
            }

            const pricePerTicket = standPrices[stand];
            const total = pricePerTicket * ticketCount;
            const confirmation = `Demo booking saved. ${name}, your preview is for ${ticketCount} ticket(s) in ${stand} for ${match}. ₹${pricePerTicket.toLocaleString("en-IN")} per ticket · Demo total: ₹${total.toLocaleString("en-IN")}. No payment or real ticket was issued.`;
            showToast("Demo booking confirmed!");
            renderBookings();
            bookingForm.reset();
            setTimeout(() => {
                bookingSummary.textContent = confirmation;
            }, 0);
        });

        renderFixtureCards();
        renderTeams();
        renderBookings();
    })();
}
