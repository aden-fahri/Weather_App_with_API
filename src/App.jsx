import { useState } from 'react';
import './App.css';
import notFoundImg from './assets/not-found.png';
import searchCityImg from './assets/search-city.png';
import locationIcon from './assets/component/location.png';
import waterDropIcon from './assets/component/water_drop.png';
import windIcon from './assets/component/air.png';
import searchIcon from './assets/component/search.png';

// Import weather icons
import thunderstorm from './assets/weather/thunderstorm.png';
import drizzle from './assets/weather/drizzle.png';
import rain from './assets/weather/rain.png';
import snow from './assets/weather/snow.png';
import atmosphere from './assets/weather/atmosphere.png';
import clear from './assets/weather/clear.png';
import clouds from './assets/weather/clouds.png';

const API_KEY = "642c7edd1a2e60192e90bd5e16fabc02";

function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [forecasts, setForecasts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const getWeatherIcon = (id) => {
    if (id <= 232) return thunderstorm;
    if (id <= 321) return drizzle;
    if (id <= 531) return rain;
    if (id <= 622) return snow;
    if (id <= 781) return atmosphere;
    if (id <= 800) return clear;
    return clouds;
  };

  const getCurrentDate = () => {
    const currentData = new Date();
    const options = {
      weekday: "short",
      day: "2-digit",
      month: "short",
    };
    return currentData.toLocaleDateString("id-ID", options).toLowerCase();
  };

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) return;

    setLoading(true);
    setNotFound(false);

    try {
      // Current Weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      const weather = await weatherRes.json();

      if (weather.cod !== 200) {
        setNotFound(true);
        setWeatherData(null);
        setForecasts([]);
        return;
      }

      // 5 Day Forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      const forecastData = await forecastRes.json();

      const today = new Date().toISOString().split('T')[0];
      const filteredForecasts = forecastData.list
        .filter(item => 
          item.dt_txt.includes('12:00:00') && !item.dt_txt.includes(today)
        )
        .slice(0, 4);

      setWeatherData({
        name: weather.name,
        temp: Math.round(weather.main.temp),
        condition: weather.weather[0].main,
        humidity: weather.main.humidity,
        wind: weather.wind.speed,
        icon: weather.weather[0].id,
      });

      setForecasts(filteredForecasts);
      setNotFound(false);

    } catch (error) {
      console.error("Error fetching weather data:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (city.trim()) {
      fetchWeather(city);
      setCity('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="main-container">
      {/* Loading */}
      {loading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <h4 className="loading-text">Loading...</h4>
        </div>
      )}

      {/* Search Input */}
      <header className="input-container">
        <input
          type="text"
          className="city-input"
          placeholder="Search City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="search-btn" onClick={handleSearch}>
          <img src={searchIcon} alt="Search" className="search-icon" />
        </button>
      </header>

      {/* Not Found */}
      {notFound && (
        <section className="not-found section-message">
          <img src={notFoundImg} alt="Not Found" />
          <div>
            <h1>City Not Found</h1>
            <h4>Please check the city name</h4>
          </div>
        </section>
      )}

      {/* Initial Screen */}
      {!weatherData && !notFound && !loading && (
        <section className="search-city section-message">
          <img src={searchCityImg} alt="Search City" />
          <div>
            <h1>Search City</h1>
            <h4>Find out the weather conditions of the city</h4>
          </div>
        </section>
      )}

      {/* Weather Info */}
      {weatherData && !notFound && (
        <section className="weather-info">
          <div className="location-date-container">
            <div className="location">
              <img src={locationIcon} alt="Location" className="location-icon" />
              <h4 className="country-txt">{weatherData.name}</h4>
            </div>
            <h5 className="current-date-txt regular-txt">{getCurrentDate()}</h5>
          </div>

          <div className="weather-summary-container">
            <img
              src={getWeatherIcon(weatherData.icon)}
              className="weather-summary-img"
              alt="weather icon"
            />
            <div className="weather-summary-info">
              <h1 className="temp-txt">{weatherData.temp} °C</h1>
              <h3 className="condition-txt">{weatherData.condition}</h3>
            </div>
          </div>

          <div className="weather-conditions-container">
            <div className="condition-item">
              <img src={waterDropIcon} alt="Humidity" className="condition-icon" />
              <div className="condition-info">
                <h5 className="regular-txt">Humidity</h5>
                <h5 className="humidity-value-txt">{weatherData.humidity}%</h5>
              </div>
            </div>

            <div className="condition-item">
              <img src={windIcon} alt="Wind Speed" className="condition-icon" />
              <div className="condition-info">
                <h5 className="regular-txt">Wind Speed</h5>
                <h5 className="wind-value-txt">{weatherData.wind} M/s</h5>
              </div>
            </div>
          </div>

          <div className="forecast-items-container">
            {forecasts.map((forecast, index) => {
              const date = new Date(forecast.dt_txt);
              const dateStr = date.toLocaleDateString('en-US', { 
                day: '2-digit', 
                month: 'short' 
              });

              return (
                <div className="forecast-item" key={index}>
                  <h5 className="forecast-item-date regular-txt">{dateStr}</h5>
                  <img
                    src={getWeatherIcon(forecast.weather[0].id)}
                    className="forecast-item-img"
                    alt="forecast"
                  />
                  <h5 className="forecast-item-temp">
                    {Math.round(forecast.main.temp)} °C
                  </h5>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );

}

export default App;