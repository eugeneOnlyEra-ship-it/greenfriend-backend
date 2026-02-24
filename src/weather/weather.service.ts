import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface WeatherData {
  temp: number;
  feelsLike: number;
  humidity: number;
  description: string;
  willRain: boolean;
  rainAmountMm: number;
  windSpeedKmh: number;
  isExtreme: boolean;
  extremeNote?: string;
}

export interface WeatherAlert {
  shouldSkipWatering: boolean;
  shouldSkipSpraying: boolean;
  isHeatAlert: boolean;
  isFrostAlert: boolean;
  message: string;
}

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor(private config: ConfigService) {}

  async getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
    const apiKey = this.config.get('OPENWEATHER_API_KEY');
    try {
      const res = await axios.get(`${this.baseUrl}/weather`, {
        params: { lat, lon, appid: apiKey, units: 'metric' },
      });

      const data = res.data;
      const rainAmountMm = data.rain?.['1h'] || data.rain?.['3h'] || 0;
      const willRain = data.weather[0].main === 'Rain' || rainAmountMm > 0;
      const temp = data.main.temp;
      const isExtreme = temp > 38 || temp < 5 || data.wind.speed > 15;

      let extremeNote = '';
      if (temp > 38) extremeNote = 'Extreme heat alert';
      else if (temp < 5) extremeNote = 'Frost risk alert';
      else if (data.wind.speed > 15) extremeNote = 'High wind alert - avoid spraying';

      return {
        temp,
        feelsLike: data.main.feels_like,
        humidity: data.main.humidity,
        description: data.weather[0].description,
        willRain,
        rainAmountMm,
        windSpeedKmh: data.wind.speed * 3.6,
        isExtreme,
        extremeNote,
      };
    } catch (err) {
      this.logger.error(`Weather fetch failed: ${err.message}`);
      return null;
    }
  }

  async getForecast(lat: number, lon: number): Promise<WeatherData[]> {
    const apiKey = this.config.get('OPENWEATHER_API_KEY');
    try {
      const res = await axios.get(`${this.baseUrl}/forecast`, {
        params: { lat, lon, appid: apiKey, units: 'metric', cnt: 8 },
      });

      return res.data.list.map((item: any) => ({
        temp: item.main.temp,
        feelsLike: item.main.feels_like,
        humidity: item.main.humidity,
        description: item.weather[0].description,
        willRain: item.weather[0].main === 'Rain',
        rainAmountMm: item.rain?.['3h'] || 0,
        windSpeedKmh: item.wind.speed * 3.6,
        isExtreme: item.main.temp > 38 || item.main.temp < 5,
      }));
    } catch (err) {
      this.logger.error(`Forecast fetch failed: ${err.message}`);
      return [];
    }
  }

  generateWeatherAlert(weather: WeatherData): WeatherAlert {
    if (!weather) {
      return {
        shouldSkipWatering: false,
        shouldSkipSpraying: false,
        isHeatAlert: false,
        isFrostAlert: false,
        message: 'Weather data unavailable',
      };
    }

    const shouldSkipWatering = weather.willRain && weather.rainAmountMm > 5;
    const shouldSkipSpraying = weather.willRain || weather.windSpeedKmh > 20;
    const isHeatAlert = weather.temp > 35;
    const isFrostAlert = weather.temp < 5;

    let message = '';
    if (shouldSkipWatering) message += `Skip watering — rain expected (${weather.rainAmountMm.toFixed(1)}mm). `;
    if (shouldSkipSpraying) message += `Skip spraying — ${weather.willRain ? 'rain' : 'high winds'} expected. `;
    if (isHeatAlert) message += `Heat alert: ${weather.temp.toFixed(0)}°C — water crops early morning. `;
    if (isFrostAlert) message += `Frost risk: ${weather.temp.toFixed(0)}°C — protect sensitive crops. `;
    if (!message) message = `Weather is suitable for all farm activities. ${weather.description}.`;

    return { shouldSkipWatering, shouldSkipSpraying, isHeatAlert, isFrostAlert, message };
  }
}
