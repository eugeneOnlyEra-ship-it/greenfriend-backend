import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CropsService } from '../crops/crops.service';

@Injectable()
export class MlService {
  private readonly logger = new Logger(MlService.name);

  constructor(
    private config: ConfigService,
    private cropsService: CropsService,
  ) {}

  async predictHarvest(cropId: string, cropName: string, plantedDate: Date, lat: number, lon: number) {
    const mlUrl = this.config.get('ML_SERVICE_URL');
    try {
      const res = await axios.post(`${mlUrl}/predict/harvest`, {
        crop_name: cropName,
        planted_date: plantedDate,
        latitude: lat,
        longitude: lon,
      });

      const predictedDate = new Date(res.data.predicted_harvest_date);
      await this.cropsService.updatePredictedHarvest(cropId, predictedDate);

      return {
        predictedHarvestDate: predictedDate,
        confidence: res.data.confidence,
        daysFromNow: res.data.days_from_now,
        notes: res.data.notes,
      };
    } catch (err) {
      this.logger.warn(`ML service unavailable, using rule-based estimate`);
      return this.ruleBasedEstimate(cropName, plantedDate);
    }
  }

  private ruleBasedEstimate(cropName: string, plantedDate: Date) {
    const growthDays: Record<string, number> = {
      maize: 120, corn: 120, tomatoes: 75, tomato: 75,
      wheat: 110, rice: 130, beans: 70, soybean: 100,
      potato: 90, cassava: 270, sorghum: 100, default: 90,
    };

    const days = growthDays[cropName.toLowerCase()] || growthDays.default;
    const predictedDate = new Date(plantedDate);
    predictedDate.setDate(predictedDate.getDate() + days);

    return {
      predictedHarvestDate: predictedDate,
      confidence: 0.65,
      daysFromNow: Math.ceil((predictedDate.getTime() - Date.now()) / 86400000),
      notes: `Rule-based estimate: ~${days} days growing period for ${cropName}`,
    };
  }
}
