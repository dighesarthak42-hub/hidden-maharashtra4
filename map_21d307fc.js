
/* =========================================
   HIDDEN MAHARASHTRA
   Interactive Map and Nearby Attractions
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. SELECT HTML ELEMENTS

    const mapElement = document.getElementById("maharashtra-map");
    const locationButton = document.getElementById("use-my-location");
    const locationMessage = document.getElementById("location-message");
    const nearbyContainer = document.getElementById("nearby-attractions");
    const mapSearchInput = document.getElementById("map-search-input");
    const mapSearchButton = document.getElementById("map-search-button");

    if (!mapElement || typeof L === "undefined") {
        console.error("Map element or Leaflet library not found.");
        return;
    }

    if (mapElement._leaflet_id) return;


    // 2. CREATE MAP

    const map = L.map("maharashtra-map").setView([19.5, 75.5], 6);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors, HOT",
            subdomains: "abc",
            maxZoom: 19
        }
    ).addTo(map);


    // 3. TOURIST DESTINATIONS

    const touristPlaces = [

        {
            id: 1,
            name: "Raigad Fort",
            region: "Raigad",
            category: "Fort",
            image: "assets/nearby/raigad-nearby.jpg",
            coords: [18.2345, 73.4408]
        },

        {
            id: 2,
            name: "Pratapgad",
            region: "Satara",
            category: "Fort",
            image: "assets/nearby/pratapgad-nearby.jpg",
            coords: [17.9348, 73.5801]
        },

        {
            id: 3,
            name: "Murud-Janjira",
            region: "Raigad",
            category: "Fort",
            image: "assets/nearby/murud-janjira-nearby.jpg",
            coords: [18.2989, 72.9650]
        },

        {
            id: 4,
            name: "Sindhudurg Fort",
            region: "Malvan",
            category: "Fort",
            image: "assets/nearby/sindhudurg-nearby.jpg",
            coords: [16.0410, 73.4620]
        },

        {
            id: 5,
            name: "Ajanta Caves",
            region: "Chhatrapati Sambhajinagar",
            category: "Cave",
            image: "assets/nearby/ajanta-nearby.jpg",
            coords: [20.5519, 75.7033]
        },

        {
            id: 6,
            name: "Ellora Caves",
            region: "Chhatrapati Sambhajinagar",
            category: "Cave",
            image: "assets/nearby/ellora-nearby.jpg",
            coords: [20.0268, 75.1790]
        },

        {
            id: 7,
            name: "Elephanta Caves",
            region: "Mumbai Harbour",
            category: "Cave",
            image: "assets/nearby/elephanta-nearby.jpg",
            coords: [18.9633, 72.9315]
        },

        {
            id: 8,
            name: "Lonar Crater Lake",
            region: "Buldhana",
            category: "Nature",
            image: "assets/nearby/lonar-nearby.jpg",
            coords: [19.9760, 76.5090]
        },

        {
            id: 9,
            name: "Kaas Plateau",
            region: "Satara",
            category: "Nature",
            image: "assets/nearby/kaas-nearby.jpg",
            coords: [17.7200, 73.8200]
        },

        {
            id: 10,
            name: "Randha Falls",
            region: "Bhandardara",
            category: "Waterfall",
            image: "assets/nearby/randha-nearby.jpg",
            coords: [19.5360, 73.7530]
        },

        {
            id: 11,
            name: "Tarkarli",
            region: "Sindhudurg",
            category: "Coast",
            image: "assets/nearby/tarkarli-nearby.jpg",
            coords: [16.0160, 73.5120]
        },

        {
            id: 12,
            name: "Matheran",
            region: "Raigad",
            category: "Hill Station",
            image: "assets/nearby/matheran-nearby.jpg",
            coords: [18.9880, 73.2710]
        }

    ];


    // 4. MAP MARKERS

    const markerLayer = L.layerGroup().addTo(map);
    const userLocationLayer = L.layerGroup().addTo(map);

    function displayMarkers(category) {

        markerLayer.clearLayers();

        const filteredPlaces =
            category === "All"
                ? touristPlaces
                : touristPlaces.filter(
                    place => place.category === category
                );

        filteredPlaces.forEach(place => {

            const marker = L.marker(place.coords);

            marker.bindPopup(`
                <div class="map-popup">
                    <h3>${place.name}</h3>
                    <p>${place.region}</p>
                    <strong>${place.category}</strong>
                </div>
            `);

            marker.addTo(markerLayer);

        });

        if (filteredPlaces.length === 1) {

            map.setView(filteredPlaces[0].coords, 10);

        } else if (filteredPlaces.length > 1) {

            const bounds = L.latLngBounds(
                filteredPlaces.map(place => place.coords)
            );

            map.fitBounds(bounds, { padding: [30, 30] });

        }

    }

    displayMarkers("All");


    // 5. MAP CATEGORY FILTERS

    const mapFilterButtons = document.querySelectorAll(
        "[data-map-category]"
    );

    mapFilterButtons.forEach(button => {

        button.addEventListener("click", function () {

            mapFilterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            this.classList.add("active");

            displayMarkers(this.dataset.mapCategory);

        });

    });


    // 6. MAP SEARCH

    function searchMapDestination() {

        const searchText = mapSearchInput.value
            .trim()
            .toLowerCase();

        if (!searchText) {
            alert("Please enter a destination name.");
            return;
        }

        const place = touristPlaces.find(item =>
            item.name.toLowerCase().includes(searchText)
        );

        if (!place) {

            if (locationMessage) {
                locationMessage.textContent =
                    "Destination not found. Try another name.";
            }

            return;
        }

        mapFilterButtons.forEach(btn => {
            btn.classList.toggle(
                "active",
                btn.dataset.mapCategory === "All"
            );
        });

        displayMarkers("All");

        map.setView(place.coords, 11);

        markerLayer.eachLayer(marker => {

            const position = marker.getLatLng();

            if (
                position.lat === place.coords[0] &&
                position.lng === place.coords[1]
            ) {
                marker.openPopup();
            }

        });

        if (locationMessage) {
            locationMessage.textContent =
                "Showing " + place.name + " on the map.";
        }

    }

    if (mapSearchButton) {
        mapSearchButton.addEventListener(
            "click",
            searchMapDestination
        );
    }

    if (mapSearchInput) {

        mapSearchInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {
                searchMapDestination();
            }

        });

    }


    // 7. DISTANCE CALCULATION

    function calculateDistance(lat1, lon1, lat2, lon2) {

        const earthRadius = 6371;

        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;

        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) *
            Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;

        const c = 2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

        return earthRadius * c;

    }


    // 8. DISPLAY NEARBY ATTRACTIONS

    function displayNearbyAttractions(userLat, userLon) {

        if (!nearbyContainer) return;

        const nearbyPlaces = touristPlaces.map(place => {

            const distance = calculateDistance(
                userLat,
                userLon,
                place.coords[0],
                place.coords[1]
            );

            return {
                ...place,
                distance: distance
            };

        });

        nearbyPlaces.sort((a, b) => a.distance - b.distance);

        nearbyContainer.innerHTML = "";

        nearbyPlaces.forEach(place => {

            const card = document.createElement("article");

            card.className = "nearby-card";

            // Destination photograph

            const image = document.createElement("img");

            image.src = place.image;
            image.alt = place.name;
            image.loading = "lazy";
            image.className = "nearby-card-image";

            image.onerror = function () {
                this.style.display = "none";
            };

            // Card content

            const content = document.createElement("div");

            content.className = "nearby-card-content";

            content.innerHTML = `
                <span class="destination-category">
                    ${place.category}
                </span>

                <h4>${place.name}</h4>

                <p>${place.region}</p>

                <p class="nearby-distance">
                    📍 ${place.distance.toFixed(1)} km away
                </p>

                <button
                    type="button"
                    class="view-details"
                    data-id="${place.id}"
                >
                    View Details
                </button>

                <button
                    type="button"
                    class="nearby-map-button"
                >
                    View on Map
                </button>

                <button
                    type="button"
                    class="get-directions-button"
                >
                    🧭 Get Directions
                </button>

                <button
                    type="button"
                    class="share-destination-button"
                >
                    🔗 Share Destination
                </button>
            `;


            // 9. VIEW ON MAP

            const mapButton = content.querySelector(
                ".nearby-map-button"
            );

            mapButton.addEventListener("click", function () {

                map.setView(place.coords, 11);

                markerLayer.eachLayer(marker => {

                    const position = marker.getLatLng();

                    if (
                        position.lat === place.coords[0] &&
                        position.lng === place.coords[1]
                    ) {
                        marker.openPopup();
                    }

                });

                document.getElementById("map-section")
                    ?.scrollIntoView({ behavior: "smooth" });

            });


            // 10. GET DIRECTIONS

            const directionsButton = content.querySelector(
                ".get-directions-button"
            );

            directionsButton.addEventListener("click", function () {

                const latitude = place.coords[0];
                const longitude = place.coords[1];

                const googleMapsURL =
                    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

                window.open(
                    googleMapsURL,
                    "_blank",
                    "noopener,noreferrer"
                );

            });


            // 11. SHARE DESTINATION

            const shareButton = content.querySelector(
                ".share-destination-button"
            );

            shareButton.addEventListener("click", async function () {

                const destinationURL =
                    `https://www.google.com/maps/search/?api=1&query=${place.coords[0]},${place.coords[1]}`;

                const shareData = {
                    title: `Explore ${place.name}`,
                    text: `Discover ${place.name} in ${place.region} with Hidden Maharashtra!`,
                    url: destinationURL
                };

                try {

                    if (navigator.share) {

                        await navigator.share(shareData);

                    } else if (navigator.clipboard?.writeText) {

                        await navigator.clipboard.writeText(
                            `${shareData.text}\n${shareData.url}`
                        );

                        alert(
                            "Destination link copied! You can share it with friends."
                        );

                    } else {

                        window.prompt(
                            "Copy this destination link:",
                            destinationURL
                        );

                    }

                } catch (error) {

                    if (error.name !== "AbortError") {
                        console.error("Sharing failed:", error);

                        alert(
                            "Unable to share this destination."
                        );
                    }

                }

            });


            // Add card to page

            card.appendChild(image);
            card.appendChild(content);

            nearbyContainer.appendChild(card);

        });

    }


    // 12. USE MY LOCATION

    if (locationButton) {

        locationButton.addEventListener("click", function () {

            if (!navigator.geolocation) {

                if (locationMessage) {
                    locationMessage.textContent =
                        "Geolocation is not supported by your browser.";
                }

                return;
            }

            if (locationMessage) {
                locationMessage.textContent =
                    "Finding your current location...";
            }

            locationButton.disabled = true;

            navigator.geolocation.getCurrentPosition(

                function (position) {

                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;

                    userLocationLayer.clearLayers();

                    const userMarker = L.marker([
                        latitude,
                        longitude
                    ]).addTo(userLocationLayer);

                    userMarker.bindPopup(
                        "<strong>Your Current Location</strong>"
                    ).openPopup();

                    map.setView(
                        [latitude, longitude],
                        10
                    );

                    if (locationMessage) {
                        locationMessage.textContent =
                            "Your location found! Nearby attractions are displayed below.";
                    }

                    displayNearbyAttractions(
                        latitude,
                        longitude
                    );

                    locationButton.disabled = false;

                },

                function (error) {

                    let message = "Unable to get your location.";

                    if (error.code === 1) {
                        message =
                            "Location permission denied. Please allow location access in your browser.";
                    } else if (error.code === 2) {
                        message =
                            "Your current location is unavailable.";
                    } else if (error.code === 3) {
                        message =
                            "Location request timed out. Please try again.";
                    }

                    if (locationMessage) {
                        locationMessage.textContent = message;
                    }

                    locationButton.disabled = false;

                },

                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0
                }

            );

        });

    }


    // 13. INITIALIZATION

    console.log(
        "Hidden Maharashtra map and nearby attractions loaded successfully!"
    );

});
