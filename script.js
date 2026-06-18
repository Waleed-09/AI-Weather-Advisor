function getWeatherIcon(condition) {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) return '🌧️';
    if (conditionLower.includes('clear') || conditionLower.includes('sunny')) return '☀️';
    if (conditionLower.includes('cloud') || conditionLower.includes('broken') || conditionLower.includes('few')) return '☁️';
    if (conditionLower.includes('snow')) return '❄️';
    if (conditionLower.includes('thunder')) return '⛈️';
    if (conditionLower.includes('haze')) return '🌫️';
    return '🌡️';
}

function getTempColorClass(temp) {
    if (temp > 30) return 'temp-hot';
    if (temp < 15) return 'temp-cold';
    return 'temp-mild';
}

function getWeatherTrivia(condition) {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('rain')) return "Did you know? Rain reduces air pollution and refreshes the environment!";
    if (conditionLower.includes('snow')) return "Fun Fact: Snowflakes can have up to 200 intricate patterns!";
    if (conditionLower.includes('sunny')) return "Tip: Sunlight helps your body produce Vitamin D.";
    if (conditionLower.includes('cloud')) return "Clouds cover the sky but play a key role in Earth's weather system.";
    return "Enjoy the weather and plan your day wisely!";
}

function generateAIAdvice(temp, condition, city, humidity, wind) {
    const summary = `Current weather in ${city}: ${condition}, ${temp}°C.`;
    const feelsLike = (temp + wind / 10).toFixed(1);
    const attire = temp > 25 ? "Wear light clothing and stay hydrated." : temp < 10 ? "Wear heavy jackets and layers." : "Dress comfortably with a light jacket.";
    const safety = condition.toLowerCase().includes('rain') ? "Carry umbrella, slippery roads possible." : "Safe to travel.";

    let alerts = "";
    if (condition.toLowerCase().includes('rain')) {
        alerts += "<p><strong>Alert:</strong> It's raining. Drive safely and carry an umbrella.</p>";
    }
    if (condition.toLowerCase().includes('snow')) {
        alerts += "<p><strong>Alert:</strong> Snow expected. Wear warm clothes and watch for icy roads.</p>";
    }

    const now = new Date();
    const hours = now.getHours();
    let dayTip = hours < 12 ? "Good Morning! Ideal time for outdoor activity if weather permits." 
                : hours < 18 ? "Good Afternoon! Consider indoor or shaded activities." 
                : "Good Evening! Perfect time for relaxing indoor activities.";

    return `
        <p><strong>Summary:</strong> ${summary}</p>
        <p><strong>Feels Like:</strong> ${feelsLike}°C</p>
        <p><strong>Attire & Activity:</strong> ${attire}</p>
        <p><strong>Safety & Travel:</strong> ${safety}</p>
        <p><strong>Humidity:</strong> ${humidity}% may affect comfort.</p>
        <p><strong>Wind:</strong> ${wind} m/s.</p>
        ${alerts}
        <p><strong>Daily Tip:</strong> ${dayTip}</p>
        <p><strong>Weather Trivia:</strong> ${getWeatherTrivia(condition)}</p>
        <p><strong>AI Tip:</strong> Plan your day according to the weather conditions.</p>
    `;
}

async function getWeather() {
    const city = document.getElementById("city-input").value.trim();
    const key = "0243a9ced49e22e02e948e6c--------";

    const weatherEl = document.getElementById("weather-data");
    const aiEl = document.getElementById("ai-advice");

    if (!city) {
        weatherEl.innerHTML = `<h2>Current Weather</h2><p style="color:red;">Please enter a city name!</p>`;
        aiEl.innerHTML = `<h2>AI Insight & Advice</h2><p>Waiting for input...</p>`;
        return;
    }

    weatherEl.innerHTML = `<h2>Current Weather</h2><p class="loading">Fetching data for ${city}...</p>`;
    aiEl.innerHTML = `<h2>AI Insight & Advice</h2><p class="loading"><span class="spinner"></span> Generating advice...</p>`;

    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${key}&units=metric`);
        if (!res.ok) throw new Error("City not found");

        const data = await res.json();
        const temp = data.main.temp;
        const humidity = data.main.humidity;
        const condition = data.weather[0].description;
        const wind = data.wind.speed;
        const icon = getWeatherIcon(condition);
        const tempClass = getTempColorClass(temp);

        weatherEl.innerHTML = `
            <h2>Current Weather in ${city} ${icon}</h2>
            <p><strong>Temperature:</strong> <span class="${tempClass}">${temp}°C</span></p>
            <p><strong>Condition:</strong> ${condition.toUpperCase()}</p>
            <p><strong>Humidity:</strong> ${humidity}%</p>
            <p><strong>Wind Speed:</strong> ${wind} m/s</p>
        `;

        aiEl.innerHTML = `<h2>AI Insight & Advice</h2>${generateAIAdvice(temp, condition, city, humidity, wind)}`;

    } catch (err) {
        weatherEl.innerHTML = `<h2>Current Weather</h2><p style="color:red;">❌ City not found!</p>`;
        aiEl.innerHTML = `<h2>AI Insight & Advice</h2><p style="color:red;">Cannot generate advice without weather data.</p>`;
        console.error(err);
    }
}

function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Voice recognition not supported. Use Chrome/Edge.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();
    document.getElementById("city-input").placeholder = "Listening...";

    recognition.onresult = (event) => {
        const voiceText = event.results[0][0].transcript;
        document.getElementById("city-input").value = voiceText;
        getWeather();
    };

    recognition.onerror = () => alert("Voice recognition error. Try again.");
    recognition.onend = () => document.getElementById("city-input").placeholder = "Enter City Name (e.g., Islamabad)";
}
