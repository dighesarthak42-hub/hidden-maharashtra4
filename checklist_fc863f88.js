/* ================= TRAVEL CHECKLIST ================= */

document.addEventListener("DOMContentLoaded", function () {

    const items = document.querySelectorAll(".packing-item");
    const progressText = document.getElementById("checklist-progress-text");
    const progressBar = document.getElementById("checklist-progress-bar");
    const countText = document.getElementById("checklist-count");
    const resetButton = document.getElementById("reset-checklist");

    if (!items.length || !progressText || !progressBar ||
        !countText || !resetButton) {
        return;
    }

    const STORAGE_KEY = "hiddenMaharashtraPackingChecklist";

    // Load saved checklist
    function loadChecklist() {

        const savedData = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        items.forEach((item, index) => {
            item.checked = savedData[index] === true;
        });

        updateProgress();
    }

    // Save checklist progress
    function saveChecklist() {

        const checklistData = Array.from(items).map(item => item.checked);

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(checklistData)
        );
    }

    // Update progress percentage
    function updateProgress() {

        const totalItems = items.length;

        const completedItems = Array.from(items).filter(
            item => item.checked
        ).length;

        const percentage = totalItems === 0
            ? 0
            : Math.round((completedItems / totalItems) * 100);

        progressText.textContent = percentage + "% Completed";

        progressBar.style.width = percentage + "%";

        countText.textContent =
            completedItems + " of " + totalItems + " items packed";
    }

    // Listen for checkbox changes
    items.forEach(item => {

        item.addEventListener("change", function () {

            saveChecklist();
            updateProgress();

        });

    });

    // Reset checklist
    resetButton.addEventListener("click", function () {

        const confirmReset = confirm(
            "Are you sure you want to reset your packing checklist?"
        );

        if (!confirmReset) return;

        items.forEach(item => {
            item.checked = false;
        });

        saveChecklist();
        updateProgress();

    });

    // Initialize checklist
    loadChecklist();

});