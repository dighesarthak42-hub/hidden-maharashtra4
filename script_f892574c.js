
/* =========================================
   HIDDEN MAHARASHTRA
   Complete Main JavaScript
========================================= */


/* ===== 1. SELECT HTML ELEMENTS ===== */

const destinationGrid = document.getElementById("destination-grid");
const searchInput = document.getElementById("destination-search");
const filterButtons = document.querySelectorAll(".filter-btn");
const emptyState = document.getElementById("empty-state");
const destinationDialog = document.getElementById("destination-dialog");
const dialogBody = document.getElementById("dialog-body");
const dialogClose = document.getElementById("dialog-close");
const plannerList = document.getElementById("planner-list");
const plannerCount = document.getElementById("planner-count");
const navToggle = document.getElementById("nav-toggle");
const siteHeader = document.getElementById("site-header");
const siteMenu = document.getElementById("site-menu");


/* ===== 2. APPLICATION STATE ===== */

let selectedCategory = "All";
let searchText = "";
let tripList = loadTripList();


/* ===== 3. LOAD SAVED TRIP ===== */

function loadTripList() {

    try {

        const savedTrip = localStorage.getItem(
            "hiddenMaharashtraTrip"
        );

        return savedTrip ? JSON.parse(savedTrip) : [];

    } catch (error) {

        console.error("Could not load saved trip:", error);
        return [];

    }

}


/* ===== 4. SAVE TRIP ===== */

function saveTripList() {

    localStorage.setItem(
        "hiddenMaharashtraTrip",
        JSON.stringify(tripList)
    );

}


/* ===== 5. DISPLAY DESTINATIONS ===== */

function displayDestinations(list) {

    if (!destinationGrid || !emptyState) return;

    destinationGrid.innerHTML = "";

    emptyState.hidden = list.length !== 0;

    list.forEach(destination => {

        const card = document.createElement("article");

        card.className = "destination-card";

        card.innerHTML = `

            <img
                src="${destination.image}"
                alt="${destination.name}"
                loading="lazy"
            >

            <div class="destination-card-content">

                <span class="destination-category">
                    ${destination.category}
                </span>

                <h3>${destination.name}</h3>

                <p>${destination.region}</p>

                <p>${destination.description}</p>

                <div class="card-actions">

                    <button
                        type="button"
                        class="view-details"
                        data-id="${destination.id}"
                    >
                        View Details
                    </button>

                    <button
                        type="button"
                        class="add-to-trip"
                        data-id="${destination.id}"
                    >
                        + Add to Trip
                    </button>

                </div>

            </div>

        `;

        destinationGrid.appendChild(card);

    });

}


/* ===== 6. SEARCH AND FILTER ===== */

function filterDestinations() {

    const filteredList = destinations.filter(destination => {

        const matchesCategory =
            selectedCategory === "All" ||
            destination.category === selectedCategory;

        const matchesSearch =
            destination.name.toLowerCase().includes(searchText) ||
            destination.region.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;

    });

    displayDestinations(filteredList);

}


/* Search event */

if (searchInput) {

    searchInput.addEventListener("input", function () {

        searchText = this.value.trim().toLowerCase();

        filterDestinations();

    });

}


/* Category filter events */

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedCategory = this.dataset.category;

        filterDestinations();

    });

});


/* ===== 7. OPEN DESTINATION DETAILS ===== */

function openDestinationDetails(id) {

    const destination = destinations.find(
        item => item.id === id
    );

    if (!destination || !destinationDialog || !dialogBody) return;

    const travelTips = destination.travelTips || [];

    const nearbyAttractions = destination.nearbyAttractions || [];

    const visitorInfo = destination.visitorInfo || {};

    dialogBody.innerHTML = `

        <span class="destination-category">
            ${destination.category}
        </span>

        <h2>${destination.name}</h2>

        <p>
            <strong>Location:</strong>
            ${destination.region}
        </p>

        <p>${destination.description}</p>

        <hr>

        <h3>Travel Guide</h3>

        <p>
            <strong>How to Reach:</strong>
            ${destination.howToReach || "Travel information is currently unavailable."}
        </p>

        <p>
            <strong>Best Time to Visit:</strong>
            ${destination.bestTime}
        </p>

        <p>
            <strong>Suggested Duration:</strong>
            ${destination.duration}
        </p>

        <h3>Travel Tips</h3>

        <ul class="visitor-list">
            ${travelTips.map(tip => `<li>${tip}</li>`).join("")}
        </ul>

        <h3>Nearby Attractions</h3>

        <ul class="visitor-list">
            ${nearbyAttractions.map(place => `<li>${place}</li>`).join("")}
        </ul>

        <h3>Visitor Information</h3>

        <div class="visitor-info-box">

            <p>
                <strong>Best Season:</strong>
                ${visitorInfo.bestSeason || destination.bestTime}
            </p>

            <p>
                <strong>Recommended Duration:</strong>
                ${visitorInfo.recommendedDuration || destination.duration}
            </p>

            <p>
                <strong>Transport:</strong>
                ${visitorInfo.transport || "Check local transport options."}
            </p>

        </div>

        <button
            type="button"
            class="dialog-add-button"
            id="dialog-add-button"
        >
            + Add to My Trip
        </button>

    `;

    destinationDialog.showModal();

    document
        .getElementById("dialog-add-button")
        .addEventListener("click", function () {

            addToTrip(id);

        });

}


/* ===== 8. CLOSE DIALOG ===== */

if (dialogClose && destinationDialog) {

    dialogClose.addEventListener("click", function () {

        destinationDialog.close();

    });


    /* Close when clicking outside */

    destinationDialog.addEventListener("click", function (event) {

        if (event.target === destinationDialog) {

            destinationDialog.close();

        }

    });

}


/* ===== 9. ADD DESTINATION TO TRIP ===== */

function addToTrip(id) {

    const destination = destinations.find(
        item => item.id === id
    );

    if (!destination) return;

    const alreadyAdded = tripList.some(
        item => item.id === id
    );

    if (alreadyAdded) {

        alert("This destination is already in your trip!");

        return;

    }

    tripList.push(destination);

    saveTripList();

    displayTripList();

    alert(destination.name + " added to your trip!");

}


/* ===== 10. REMOVE DESTINATION FROM TRIP ===== */

function removeFromTrip(id) {

    tripList = tripList.filter(
        item => item.id !== id
    );

    saveTripList();

    displayTripList();

}


/* ===== 11. DISPLAY TRIP PLANNER ===== */

function displayTripList() {

    if (!plannerList || !plannerCount) return;

    plannerList.innerHTML = "";

    plannerCount.textContent = tripList.length;

    if (tripList.length === 0) {

        plannerList.innerHTML = `

            <p class="planner-empty">
                Your itinerary is currently empty.
            </p>

        `;

        return;

    }

    tripList.forEach(destination => {

        const tripItem = document.createElement("div");

        tripItem.className = "trip-item";

        tripItem.innerHTML = `

            <div class="trip-item-info">

                <h3>${destination.name}</h3>

                <p>${destination.region}</p>

            </div>

            <button
                type="button"
                class="remove-trip"
                data-id="${destination.id}"
            >
                Remove
            </button>

        `;

        plannerList.appendChild(tripItem);

    });

}


/* ===== 12. MOBILE NAVIGATION ===== */

if (navToggle && siteHeader) {

    navToggle.addEventListener("click", function () {

        const isOpen = siteHeader.classList.toggle("is-open");

        navToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        navToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

}


/* Close mobile menu after clicking a link */

if (siteMenu && navToggle && siteHeader) {

    siteMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", function () {

            siteHeader.classList.remove("is-open");

            navToggle.setAttribute("aria-expanded", "false");

            navToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        });

    });

}


/* ===== 13. HANDLE BUTTON CLICKS ===== */

document.addEventListener("click", function (event) {

    const detailsButton = event.target.closest(".view-details");

    const addButton = event.target.closest(".add-to-trip");

    const removeButton = event.target.closest(".remove-trip");

    if (detailsButton) {

        openDestinationDetails(
            Number(detailsButton.dataset.id)
        );

    }

    if (addButton) {

        addToTrip(
            Number(addButton.dataset.id)
        );

    }

    if (removeButton) {

        removeFromTrip(
            Number(removeButton.dataset.id)
        );

    }

});


/* ===== 14. INITIALIZE WEBSITE ===== */

filterDestinations();

displayTripList();

console.log("Hidden Maharashtra website loaded successfully!");



/* =========================================
   15. SMART TRAVEL BUDGET CALCULATOR
========================================= */

const calculateBudgetButton =
    document.getElementById("calculate-budget");

if (calculateBudgetButton) {

    calculateBudgetButton.addEventListener("click", function () {

        const travellers = Number(
            document.getElementById("travellers").value
        );

        const days = Number(
            document.getElementById("days").value
        );

        const travelCost = Number(
            document.getElementById("travel-cost").value
        );

        const hotelCost = Number(
            document.getElementById("hotel-cost").value
        );

        const foodCost = Number(
            document.getElementById("food-cost").value
        );

        const otherCost = Number(
            document.getElementById("other-cost").value
        );

        const result = document.getElementById("budget-result");

        const values = [
            travellers,
            days,
            travelCost,
            hotelCost,
            foodCost,
            otherCost
        ];

        // Validate inputs

        if (
            !values.every(Number.isFinite) ||
            !Number.isInteger(travellers) ||
            !Number.isInteger(days) ||
            travellers < 1 ||
            days < 1 ||
            values.slice(2).some(value => value < 0)
        ) {

            result.innerHTML = `

                <h3>Invalid Details</h3>

                <p>
                    Please enter valid budget details.
                </p>

            `;

            return;

        }

        // Calculate expenses

        const totalTravel = travelCost;

        const totalHotel = hotelCost * days;

        const totalFood = foodCost * travellers * days;

        const totalOther = otherCost;

        const totalBudget =
            totalTravel +
            totalHotel +
            totalFood +
            totalOther;

        const perPerson = totalBudget / travellers;

        // Display result

        result.innerHTML = `

            <h3>Your Estimated Trip Budget</h3>

            <div class="budget-summary">

                <p>
                    <strong>Travel Expenses:</strong>
                    ₹${totalTravel.toLocaleString("en-IN")}
                </p>

                <p>
                    <strong>Hotel Expenses:</strong>
                    ₹${totalHotel.toLocaleString("en-IN")}
                </p>

                <p>
                    <strong>Food Expenses:</strong>
                    ₹${totalFood.toLocaleString("en-IN")}
                </p>

                <p>
                    <strong>Other Expenses:</strong>
                    ₹${totalOther.toLocaleString("en-IN")}
                </p>

                <hr>

                <h2>
                    Total Budget:
                    ₹${totalBudget.toLocaleString("en-IN")}
                </h2>

                <h3>
                    Per Person:
                    ₹${perPerson.toLocaleString("en-IN")}
                </h3>

            </div>

            <p class="budget-note">
                * This is an estimated budget, not a confirmed travel quotation.
            </p>

        `;

    });

}



/* =========================================
   16. DOWNLOAD TRAVEL PLAN WITH BUDGET
========================================= */

const downloadPlanButton = document.getElementById(
    "download-travel-plan"
);

if (downloadPlanButton) {

    downloadPlanButton.addEventListener("click", function () {

        // Check selected destinations

        if (tripList.length === 0) {

            alert("Please add destinations to your trip first!");

            return;

        }

        // Check PDF library

        if (!window.jspdf || !window.jspdf.jsPDF) {

            alert(
                "PDF library not loaded. Please check your internet connection."
            );

            return;

        }

        // Read budget inputs

        const travellers = Number(
            document.getElementById("travellers").value
        );

        const days = Number(
            document.getElementById("days").value
        );

        const travelCost = Number(
            document.getElementById("travel-cost").value
        );

        const hotelCost = Number(
            document.getElementById("hotel-cost").value
        );

        const foodCost = Number(
            document.getElementById("food-cost").value
        );

        const otherCost = Number(
            document.getElementById("other-cost").value
        );

        // Validate budget details

        const values = [
            travellers,
            days,
            travelCost,
            hotelCost,
            foodCost,
            otherCost
        ];

        if (
            !values.every(Number.isFinite) ||
            !Number.isInteger(travellers) ||
            !Number.isInteger(days) ||
            travellers < 1 ||
            days < 1 ||
            values.slice(2).some(value => value < 0)
        ) {

            alert("Please enter valid budget details first.");

            return;

        }

        // Calculate budget

        const totalTravel = travelCost;

        const totalHotel = hotelCost * days;

        const totalFood = foodCost * travellers * days;

        const totalOther = otherCost;

        const totalBudget =
            totalTravel +
            totalHotel +
            totalFood +
            totalOther;

        const perPerson = totalBudget / travellers;

        // Format Indian currency

        function formatRupees(amount) {

            return "Rs. " + amount.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });

        }

        // Create PDF

        const { jsPDF } = window.jspdf;

        const doc = new jsPDF();

        let y = 20;

        // Project heading

        doc.setFont("helvetica", "bold");

        doc.setFontSize(22);

        doc.text("HIDDEN MAHARASHTRA", 20, y);

        y += 10;

        doc.setFont("helvetica", "normal");

        doc.setFontSize(12);

        doc.text("Your Personal Travel Plan", 20, y);

        y += 10;

        // Generated date

        doc.setFontSize(10);

        doc.text(
            "Generated on: " +
            new Date().toLocaleDateString("en-IN"),
            20,
            y
        );

        y += 15;

        // Destination heading

        doc.setFont("helvetica", "bold");

        doc.setFontSize(14);

        doc.text("YOUR SELECTED DESTINATIONS", 20, y);

        y += 10;

        doc.setFont("helvetica", "normal");

        doc.setFontSize(11);

        doc.text(
            "Total Destinations: " + tripList.length,
            20,
            y
        );

        y += 12;

        // Destination details

        tripList.forEach((destination, index) => {

            if (y > 250) {

                doc.addPage();

                y = 20;

            }

            doc.setFont("helvetica", "bold");

            doc.setFontSize(12);

            doc.text(
                (index + 1) + ". " + destination.name,
                20,
                y
            );

            y += 7;

            doc.setFont("helvetica", "normal");

            doc.setFontSize(10);

            const details = [

                "Location: " + destination.region,

                "Category: " + destination.category,

                "Best Time: " + destination.bestTime,

                "Suggested Duration: " + destination.duration

            ];

            details.forEach(detail => {

                const lines = doc.splitTextToSize(
                    detail,
                    165
                );

                if (y + lines.length * 6 > 275) {

                    doc.addPage();

                    y = 20;

                }

                doc.text(lines, 25, y);

                y += lines.length * 6;

            });

            y += 7;

            doc.setDrawColor(210, 210, 210);

            doc.line(20, y, 190, y);

            y += 10;

        });


        // Estimated budget section

        if (y > 190) {

            doc.addPage();

            y = 20;

        } else {

            y += 10;

        }

        doc.setDrawColor(196, 164, 106);

        doc.line(20, y, 190, y);

        y += 12;

        doc.setFont("helvetica", "bold");

        doc.setFontSize(16);

        doc.text("ESTIMATED TRAVEL BUDGET", 20, y);

        y += 12;

        doc.setFont("helvetica", "normal");

        doc.setFontSize(11);

        const budgetDetails = [

            ["Number of Travellers", travellers],

            ["Number of Days", days],

            ["Travel Expenses", formatRupees(totalTravel)],

            ["Hotel Expenses", formatRupees(totalHotel)],

            ["Food Expenses", formatRupees(totalFood)],

            ["Other Expenses", formatRupees(totalOther)]

        ];

        budgetDetails.forEach(item => {

            if (y > 270) {

                doc.addPage();

                y = 20;

            }

            doc.text(
                String(item[0]) + ":",
                20,
                y
            );

            doc.text(
                String(item[1]),
                115,
                y
            );

            y += 9;

        });

        y += 5;

        doc.setDrawColor(196, 164, 106);

        doc.line(20, y, 190, y);

        y += 12;

        // Total budget

        doc.setFont("helvetica", "bold");

        doc.setFontSize(15);

        doc.text(
            "TOTAL BUDGET: " + formatRupees(totalBudget),
            20,
            y
        );

        y += 12;

        // Per person budget

        doc.setFontSize(13);

        doc.text(
            "COST PER PERSON: " + formatRupees(perPerson),
            20,
            y
        );

        y += 15;

        // Budget disclaimer

        doc.setFont("helvetica", "italic");

        doc.setFontSize(9);

        const note = doc.splitTextToSize(
            "Note: This is an estimated budget based on the values entered by the visitor. Actual travel expenses may vary.",
            170
        );

        if (y + note.length * 5 > 280) {

            doc.addPage();

            y = 20;

        }

        doc.text(note, 20, y);

        // Download PDF - only once

        doc.save("Hidden-Maharashtra-Travel-Plan.pdf");

        alert(
            "Your travel plan with budget estimate has been downloaded successfully!"
        );

    });

}

console.log("All Hidden Maharashtra features initialized successfully!");
