// Hidden Maharashtra - Photo Gallery

const galleryContainer = document.getElementById("photo-gallery");

if (galleryContainer && typeof destinations !== "undefined") {
    galleryContainer.innerHTML = destinations.map(destination => `
        <div class="gallery-item">
            <img
                src="${destination.image}"
                alt="${destination.name}"
                loading="lazy"
                data-gallery-image="${destination.image}"
                data-gallery-name="${destination.name}"
            >
            <div class="gallery-caption">
                <h3>${destination.name}</h3>
                <p>${destination.region}</p>
            </div>
        </div>
    `).join("");

    galleryContainer.addEventListener("click", function (event) {
        const image = event.target.closest("[data-gallery-image]");

        if (!image) return;

        const lightbox = document.createElement("div");
        lightbox.className = "gallery-lightbox";

        lightbox.innerHTML = `
            <button class="gallery-close" aria-label="Close">&times;</button>
            <img src="${image.dataset.galleryImage}" alt="${image.dataset.galleryName}">
            <h3>${image.dataset.galleryName}</h3>
        `;

        document.body.appendChild(lightbox);

        lightbox.addEventListener("click", function (e) {
            if (e.target === lightbox || e.target.closest(".gallery-close")) {
                lightbox.remove();
            }
        });
    });
}