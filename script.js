// Get HTML Elements

var form = document.getElementById("form");

var cityInput = document.getElementById("city");

var searchBtn = document.getElementById("searchBtn");

var statusMessage = document.getElementById("status");

var currentWeather = document.getElementById("currentWeather");

var forecastSection = document.getElementById("forecastSection");

var forecastContainer = document.getElementById("forecast");


// Weather Codes

var weatherCodes = {

    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",

    45: "Fog",
    48: "Rime Fog",

    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Heavy Drizzle",

    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",

    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",

    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Heavy Rain Showers",

    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm"

};


// Weather Icons

var weatherIcons = {

    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",

    45: "🌫️",
    48: "🌫️",

    51: "🌦️",
    53: "🌧️",
    55: "🌧️",

    61: "🌧️",
    63: "🌧️",
    65: "🌧️",

    71: "🌨️",
    73: "❄️",
    75: "❄️",

    80: "🌦️",
    81: "🌧️",
    82: "⛈️",

    95: "⛈️",
    96: "⛈️",
    99: "⛈️"

};


// Function 1: Find City

async function findCity(name) {

    var url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("Search service is not responding.");
    }

    var data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    var city = data.results[0];

    return {

        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude

    };

}


// Function 2: Get Weather

async function getWeather(lat, lon) {

    var url =
        "https://api.open-meteo.com/v1/forecast?latitude="
        + lat
        + "&longitude="
        + lon
        + "&current=temperature_2m,weather_code"
        + "&daily=temperature_2m_max,temperature_2m_min,weather_code"
        + "&forecast_days=5&timezone=auto";

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load weather forecast.");
    }

    return await response.json();

}


// Function 3: Display Weather

function displayWeather(city, weather) {

    var current = weather.current;

    var code = current.weather_code;

    document.getElementById("location").textContent =
        city.name + ", " + city.country;

    document.getElementById("temperature").textContent =
        current.temperature_2m + " °C";

    document.getElementById("condition").textContent =
        weatherCodes[code] || "Unknown Weather";

    document.getElementById("currentIcon").textContent =
        weatherIcons[code] || "🌡️";

    currentWeather.hidden = false;


    // Five Day Forecast

    forecastContainer.replaceChildren();

    for (var i = 0; i < 5; i++) {

        var card = document.createElement("div");

        card.className = "forecast-card";

        var date = new Date(
            weather.daily.time[i] + "T12:00:00"
        );

        var day = date.toLocaleDateString("en-IN", {

            weekday: "short",
            day: "numeric",
            month: "short"

        });

        var weatherCode = weather.daily.weather_code[i];

        var heading = document.createElement("h3");

        heading.textContent = day;

        var icon = document.createElement("div");

        icon.className = "forecast-icon";

        icon.textContent = weatherIcons[weatherCode] || "🌡️";

        var condition = document.createElement("p");

        condition.textContent =
            weatherCodes[weatherCode] || "Unknown Weather";

        var max = document.createElement("p");

        max.textContent =
            "Max: " + weather.daily.temperature_2m_max[i] + " °C";

        var min = document.createElement("p");

        min.textContent =
            "Min: " + weather.daily.temperature_2m_min[i] + " °C";

        card.appendChild(heading);

        card.appendChild(icon);

        card.appendChild(condition);

        card.appendChild(max);

        card.appendChild(min);

        forecastContainer.appendChild(card);

    }

    forecastSection.hidden = false;

}


// Function 4: Search Form

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    var name = cityInput.value.trim();

    // Empty Input Validation

    if (!name) {

        statusMessage.textContent =
            "Please enter a city name.";

        currentWeather.hidden = true;

        forecastSection.hidden = true;

        return;

    }

    // Loading State

    searchBtn.disabled = true;

    searchBtn.textContent = "Loading...";

    statusMessage.textContent =
        "Loading weather information...";

    currentWeather.hidden = true;

    forecastSection.hidden = true;

    try {

        // Find City

        var city = await findCity(name);

        // Fetch Weather

        var weather = await getWeather(city.lat, city.lon);

        // Display Results

        displayWeather(city, weather);

        statusMessage.textContent =
            "Weather updated successfully!";

        // Save Last City

        localStorage.setItem("lastCity", city.name);

    }

    catch (error) {

        if (error instanceof TypeError) {

            statusMessage.textContent =
                "Network problem. Please check your internet connection.";

        } else {

            statusMessage.textContent = error.message;

        }

    }

    finally {

        searchBtn.disabled = false;

        searchBtn.textContent = "Search";

    }

});


// Function 5: Remember Last City

window.addEventListener("DOMContentLoaded", function () {

    var lastCity = localStorage.getItem("lastCity");

    if (lastCity) {

        cityInput.value = lastCity;

        form.requestSubmit();

    }

});