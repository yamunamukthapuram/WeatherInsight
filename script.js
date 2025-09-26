let isCelsius = true;
const apiKey = "af7fb1dbe966219ef45af121fad4addb";
let recentCities = JSON.parse(localStorage.getItem("recentCities") || "[]");

// Check if user is logged in
if(!localStorage.getItem("loggedInUser")) {
    window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", () => {
    displayRecentCities();
    if(recentCities.length) {
        document.getElementById("city").value = recentCities[0];
        getWeather();
    }
});

async function getWeather() {
    const city = document.getElementById("city").value.trim();
    const weatherDiv = document.getElementById("weather");
    const forecastDiv = document.getElementById("forecast");
    const loader = document.getElementById("loader");

    if (!city) return;

    loader.style.display = "block";
    weatherDiv.innerHTML = "";
    forecastDiv.innerHTML = "";

    const unit = isCelsius ? "metric" : "imperial";
    const unitSymbol = isCelsius ? "°C" : "°F";

    try {
        const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${unit}`);
        if (!weatherRes.ok) throw new Error("City not found");
        const data = await weatherRes.json();
        const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

        weatherDiv.innerHTML = `
            <h3>${data.name}, ${data.sys.country}</h3>
            <img src="${icon}" class="icon" alt="${data.weather[0].description}">
            <p>🌡️ Temp: <b>${data.main.temp} ${unitSymbol}</b></p>
            <p>🌡️ Feels Like: ${data.main.feels_like} ${unitSymbol}</p>
            <p>☁️ Condition: ${data.weather[0].description}</p>
            <p>💧 Humidity: ${data.main.humidity}%</p>
            <p>💨 Wind: ${data.wind.speed} ${isCelsius ? "m/s" : "mph"}</p>
        `;

        // Forecast
        const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${unit}`);
        const forecastData = await forecastRes.json();
        forecastDiv.innerHTML = "<h4>📅 5-Day Forecast</h4>";
        for(let i=0;i<forecastData.list.length;i+=8){
            const day = forecastData.list[i];
            const date = new Date(day.dt*1000).toLocaleDateString("en-US",{ weekday:"short"});
            const iconDay = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
            forecastDiv.innerHTML += `
                <div class="forecast-day">
                    <p><b>${date}</b></p>
                    <img src="${iconDay}" alt="">
                    <p>${day.main.temp} ${unitSymbol}</p>
                </div>
            `;
        }

        addRecentCity(city);

    } catch(err) {
        weatherDiv.innerHTML = `<p>${err.message}</p>`;
    } finally {
        loader.style.display = "none";
    }
}

function toggleUnit() { 
    isCelsius = !isCelsius; 
    getWeather(); 
}

function toggleDarkMode() { 
    document.body.classList.toggle("dark"); 
}

function getLocationWeather() {
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(async pos=>{
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const unit = isCelsius ? "metric" : "imperial";
            const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`);
            const data = await res.json();
            document.getElementById("city").value = data.name;
            getWeather();
        });
    } else alert("Geolocation not supported.");
}

function addRecentCity(city){
    recentCities = recentCities.filter(c => c !== city);
    recentCities.unshift(city);
    if(recentCities.length>5) recentCities.pop();
    localStorage.setItem("recentCities",JSON.stringify(recentCities));
    displayRecentCities();
}

function displayRecentCities(){
    const container = document.getElementById("recent-searches");
    container.innerHTML = "";
    recentCities.forEach(city => {
        const div = document.createElement("div");
        div.className = "recent-item";
        div.innerHTML = `<span class="city-name" onclick="searchCity('${city}')">${city}</span>
                         <button class="delete-btn" onclick="deleteCity('${city}')">❌</button>`;
        container.appendChild(div);
    });
}

function searchCity(city){
    document.getElementById("city").value = city;
    getWeather();
}

function deleteCity(city){
    recentCities = recentCities.filter(c => c !== city);
    localStorage.setItem("recentCities", JSON.stringify(recentCities));
    displayRecentCities();
}

function logout(){
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
}
