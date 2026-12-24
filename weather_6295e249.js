
/* ================= WEATHER EXPLORER ================= */

// Sample demonstration data.
// These values are not live weather observations.

const weatherData = {

    raigad: {
        name: "Raigad Fort",
        temperature: 28,
        condition: "Sunny",
        icon: "☀️",
        humidity: 45,
        wind: 12
    },

    pratapgad: {
        name: "Pratapgad",
        temperature: 24,
        condition: "Partly Cloudy",
        icon: "⛅",
        humidity: 55,
        wind: 10
    },

    ajanta: {
        name: "Ajanta Caves",
        temperature: 32,
        condition: "Hot and Sunny",
        icon: "🌤️",
        humidity: 38,
        wind: 14
    },

    ellora: {
        name: "Ellora Caves",
        temperature: 31,
        condition: "Sunny",
        icon: "☀️",
        humidity: 40,
        wind: 11
    },

    matheran: {
        name: "Matheran",
        temperature: 22,
        condition: "Cloudy",
        icon: "☁️",
        humidity: 70,
        wind: 9
    },

    kaas: {
        name: "Kaas Plateau",
        temperature: 23,
        condition: "Pleasant",
        icon: "🌥️",
        humidity: 65,
        wind: 8
    },

    lonar: {
        name: "Lonar Crater Lake",
        temperature: 30,
        condition: "Sunny",
        icon: "☀️",
        humidity: 42,
        wind: 13
    },

    randha: {
        name: "Randha Falls",
        temperature: 25,
        condition: "Cloudy",
        icon: "🌧️",
        humidity: 78,
        wind: 7
    },

    tarkarli: {
        name: "Tarkarli",
        temperature: 29,
        condition: "Humid",
        icon: "🌤️",
        humidity: 75,
        wind: 15
    },

    sindhudurg: {
        name: "Sindhudurg Fort",
        temperature: 28,
        condition: "Partly Cloudy",
        icon: "⛅",
        humidity: 72,
        wind: 13
    },

    murud: {
        name: "Murud-Janjira",
        temperature: 29,
        condition: "Sunny",
        icon: "☀️",
        humidity: 68,
        wind: 16
    },

    elephanta: {
        name: "Elephanta Caves",
        temperature: 30,
        condition: "Humid",
        icon: "🌤️",
        humidity: 73,
        wind: 14
    }

};


// Get HTML elements

const weatherSelect = document.getElementById("weather-destination");

const weatherIcon = document.getElementById("weather-icon");

const weatherPlace = document.getElementById("weather-place");

const weatherCondition = document.getElementById("weather-condition");

const weatherTemperature = document.getElementById("weather-temperature");

const weatherHumidity = document.getElementById("weather-humidity");

const weatherWind = document.getElementById("weather-wind");


// Display selected destination weather

function displayWeather(destination) {

    const weather = weatherData[destination];

    if (!weather) return;

    weatherPlace.textContent = weather.name;

    weatherIcon.textContent = weather.icon;

    weatherCondition.textContent = weather.condition;

    weatherTemperature.textContent = weather.temperature;

    weatherHumidity.textContent = weather.humidity + "%";

    weatherWind.textContent = weather.wind + " km/h";

}


// Listen for destination selection

if (weatherSelect) {

    weatherSelect.addEventListener("change", function () {

        displayWeather(this.value);

    });

    // Display initial weather

    displayWeather(weatherSelect.value);

}
