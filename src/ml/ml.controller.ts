import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MlService } from './ml.service';

@ApiTags('ML Predictions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ml')
export class MlController {
  constructor(private mlService: MlService) {}

  @Post('predict/harvest')
  @ApiOperation({ summary: 'Predict harvest date for a crop' })
  predictHarvest(@Body() body: { cropId: string; cropName: string; plantedDate: string; lat: number; lon: number }) {
    return this.mlService.predictHarvest(
      body.cropId,
      body.cropName,
      new Date(body.plantedDate),
      body.lat,
      body.lon,
    );
  }
}
