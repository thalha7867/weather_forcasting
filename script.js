class WeatherApp {
    constructor() {
        this.API_KEY = '703b3b0db9110874c551f49b9cedd49d';
        this.BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
        this.initializeElements();
        this.bindEvents();
        this.loadDefaultCity();
        this.updateDateTime();
        setInterval(() => this.updateDateTime(), 1000);
    }

    initializeElements() {
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.loading = document.getElementById('loading');
        this.errorMessage = document.getElementById('errorMessage');
        this.errorText = document.getElementById('errorText');
        this.weatherCard = document.getElementById('weatherCard');
        
        // Weather data elements
        this.cityName = document.getElementById('cityName');
        this.countryName = document.getElementById('countryName');
        this.currentDate = document.getElementById('currentDate');
        this.currentTime = document.getElementById('currentTime');
        this.temperature = document.getElementById('temperature');
        this.weatherIcon = document.getElementById('weatherIcon');
        this.weatherMain = document.getElementById('weatherMain');
        this.weatherDesc = document.getElementById('weatherDesc');
        this.visibility = document.getElementById('visibility');
        this.humidity = document.getElementById('humidity');
        this.windSpeed = document.getElementById('windSpeed');
        this.feelsLike = document.getElementById('feelsLike');
        this.pressure = document.getElementById('pressure');
        this.uvIndex = document.getElementById('uvIndex');
        this.sunrise = document.getElementById('sunrise');
        this.sunset = document.getElementById('sunset');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });
    }

    async handleSearch() {
        const city = this.cityInput.value.trim();
        if (!city) {
            this.showError('Please enter a city name');
            return;
        }
        await this.getWeatherData(city);
    }

    async getWeatherData(city) {
        try {
            this.showLoading();
            
            const response = await fetch(
                `${this.BASE_URL}?q=${encodeURIComponent(city)}&appid=${this.API_KEY}&units=metric`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.displayWeatherData(data);
            this.cityInput.value = '';
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            if (error.message.includes('404')) {
                this.showError('City not found. Please check the spelling and try again.');
            } else if (error.message.includes('401')) {
                this.showError('API key error. Please check your API configuration.');
            } else {
                this.showError('Unable to fetch weather data. Please try again later.');
            }
        }
    }

    displayWeatherData(data) {
        try {
            // Location
            this.cityName.textContent = data.name;
            this.countryName.textContent = data.sys.country;
            
            // Temperature
            this.temperature.textContent = Math.round(data.main.temp);
            this.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
            
            // Weather condition
            this.weatherMain.textContent = data.weather[0].main;
            this.weatherDesc.textContent = this.getWeatherDescription(data.weather[0].main, data.main.temp);
            
            // Weather icon
            const iconCode = data.weather[0].icon;
            this.weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
            this.weatherIcon.alt = data.weather[0].description;
            
            // Weather details
            this.visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
            this.humidity.textContent = `${data.main.humidity}%`;
            this.windSpeed.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
            this.pressure.textContent = `${data.main.pressure} hPa`;
            this.uvIndex.textContent = this.calculateUVIndex(data.weather[0].id);
            
            // Sunrise and sunset
            const sunriseTime = new Date(data.sys.sunrise * 1000);
            const sunsetTime = new Date(data.sys.sunset * 1000);
            this.sunrise.textContent = this.formatTime(sunriseTime);
            this.sunset.textContent = this.formatTime(sunsetTime);
            
            this.showWeatherCard();
            
        } catch (error) {
            console.error('Error displaying weather data:', error);
            this.showError('Error displaying weather information.');
        }
    }

    getWeatherDescription(condition, temperature) {
        const temp = Math.round(temperature);
        const descriptions = {
            'Clear': temp > 25 ? 'Perfect weather for outdoor activities' : temp > 15 ? 'Beautiful clear skies' : 'Cool and clear',
            'Clouds': temp > 20 ? 'Partly cloudy with pleasant temperature' : 'Overcast skies',
            'Rain': 'Don\'t forget your umbrella',
            'Drizzle': 'Light rain, perfect for a cozy day indoors',
            'Thunderstorm': 'Stay safe indoors during the storm',
            'Snow': 'Winter wonderland outside',
            'Mist': 'Misty conditions, drive carefully',
            'Fog': 'Low visibility due to fog',
            'Haze': 'Hazy conditions, limited visibility'
        };
        return descriptions[condition] || 'Weather conditions as reported';
    }

    calculateUVIndex(weatherId) {
        // Simplified UV index calculation based on weather conditions
        if (weatherId >= 200 && weatherId < 300) return 2; // Thunderstorm
        if (weatherId >= 300 && weatherId < 400) return 3; // Drizzle
        if (weatherId >= 500 && weatherId < 600) return 2; // Rain
        if (weatherId >= 600 && weatherId < 700) return 1; // Snow
        if (weatherId >= 700 && weatherId < 800) return 4; // Atmosphere
        if (weatherId === 800) return 7; // Clear
        if (weatherId > 800) return 5; // Clouds
        return 5; // Default
    }

    formatTime(date) {
        return date.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    updateDateTime() {
        const now = new Date();
        const dateOptions = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        const timeOptions = { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            hour12: true 
        };
        
        this.currentDate.textContent = now.toLocaleDateString(undefined, dateOptions);
        this.currentTime.textContent = now.toLocaleTimeString(undefined, timeOptions);
    }

    showLoading() {
        this.hideAll();
        this.loading.classList.add('show');
    }

    showError(message) {
        this.hideAll();
        this.errorText.textContent = message;
        this.errorMessage.classList.add('show');
    }

    showWeatherCard() {
        this.hideAll();
        this.weatherCard.classList.add('show');
    }

    hideAll() {
        this.loading.classList.remove('show');
        this.errorMessage.classList.remove('show');
        this.weatherCard.classList.remove('show');
    }

    async loadDefaultCity() {
        // Try to get user's location first
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        const { latitude, longitude } = position.coords;
                        const response = await fetch(
                            `${this.BASE_URL}?lat=${latitude}&lon=${longitude}&appid=${this.API_KEY}&units=metric`
                        );
                        if (response.ok) {
                            const data = await response.json();
                            this.displayWeatherData(data);
                            return;
                        }
                    } catch (error) {
                        console.log('Geolocation weather fetch failed:', error);
                    }
                    // Fallback to default city
                    this.getWeatherData('London');
                },
                (error) => {
                    console.log('Geolocation failed:', error);
                    // Fallback to default city
                    this.getWeatherData('London');
                },
                { timeout: 10000 }
            );
        } else {
            // Geolocation not supported, load default city
            this.getWeatherData('London');
        }
    }
}

// Initialize the weather app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});