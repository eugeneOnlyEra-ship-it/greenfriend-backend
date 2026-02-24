import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { WeatherService } from './weather.service';

@ApiTags('Weather')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('weather')
export class WeatherController {
  constructor(private weatherService: WeatherService) {}

  @Get('current')
  @ApiOperation({ summary: 'Get current weather and farm alerts' })
  async getCurrent(@Query('lat') lat: string, @Query('lon') lon: string) {
    const weather = await this.weatherService.getCurrentWeather(+lat, +lon);
    const alert = this.weatherService.generateWeatherAlert(weather);
    return { weather, alert };
  }

  @Get('forecast')
  @ApiOperation({ summary: 'Get 24hr weather forecast' })
  async getForecast(@Query('lat') lat: string, @Query('lon') lon: string) {
    return this.weatherService.getForecast(+lat, +lon);
  }
}
