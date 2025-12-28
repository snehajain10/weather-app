const API_KEY = "24f7642ba2855df09e5f240f492d7480";
const weatherBox = document.getElementById("weather-box");
const loader = document.getElementById("loader");

function showLoader() {
    loader.style.display = "block";
    weatherBox.style.display = "none";
}

function hideLoader() {
    loader.style.display = "none";
    weatherBox.style.display = "block";
}

// Auto-location support
navigator.geolocation.getCurrentPosition(success => {
    const lat = success.coords.latitude;
    const lon = success.coords.longitude;
    getWeatherByCoords(lat, lon);
}, () => {
    console.log("Location denied → loading default");
    getWeatherByCity("Ghaziabad");
});

// Enter key search support
document.getElementById("city").addEventListener("keyup", e => {
    if (e.key === "Enter") {
        getWeatherByCity();
    }
});

async function getWeatherByCity(cityName = null) {
    const city = cityName || document.getElementById("city").value;

    if (!city || city.trim() === "") {
        alert("Please enter a city name");
        return;
    }

    showLoader();

    const url =
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    const forecastUrl =
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    await fetchWeather(url);
    fetchForecast(forecastUrl);
}

async function getWeatherByCoords(lat, lon) {
    showLoader();

    const url =
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const forecastUrl =
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    await fetchWeather(url);
    fetchForecast(forecastUrl);
}

async function fetchWeather(url) {
    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.cod != 200) {
            if(document.getElementById("city").value !== "") {
                alert("City Not Found! Try again.");
            }
            hideLoader();
            return;
        }

        document.getElementById("city-name").innerText = `📍 ${data.name}`;
        document.getElementById("temp").innerText = `🌡 ${data.main.temp}°C`;
        document.getElementById("desc").innerText = data.weather[0].description;
        document.getElementById("humidity").innerText = `💧 ${data.main.humidity}%`;
        document.getElementById("wind").innerText = `🌬 ${data.wind.speed} km/h`;
        document.getElementById("feels").innerText =
        `Feels Like: ${data.main.feels_like}°C`;

        const iconCode = data.weather[0].icon;
        document.getElementById("icon").src =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

        hideLoader();

    } catch (error) {
        alert("Something went wrong!");
        hideLoader();
    }
}

async function fetchForecast(url) {
    try {
        const res = await fetch(url);
        const data = await res.json();

        const forecastDiv = document.getElementById("forecast");
        forecastDiv.innerHTML = "";

        // Show 1 forecast per day (5 days)
        data.list.filter((_, i) => i % 8 === 0).slice(0, 5).forEach(day => {
            const icon = day.weather[0].icon;
            forecastDiv.innerHTML += `
            <div class="forecast-item">
                <img src="https://openweathermap.org/img/wn/${icon}.png" width="50">
                <p>${day.main.temp}°C</p>
            </div>`;
        });
    } catch (error) {
        console.log("Forecast error", error);
    }
}