import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Crop } from './crop.entity';

@Injectable()
export class CropsService {
  constructor(@InjectRepository(Crop) private cropRepo: Repository<Crop>) {}

  async create(data: Partial<Crop>): Promise<Crop> {
    const crop = this.cropRepo.create(data);
    return this.cropRepo.save(crop);
  }

  async findByFarm(farmId: string): Promise<Crop[]> {
    return this.cropRepo.find({ where: { farmId }, order: { plantedDate: 'DESC' } });
  }

  async findOne(id: string): Promise<Crop> {
    return this.cropRepo.findOne({ where: { id } });
  }

  async update(id: string, data: Partial<Crop>): Promise<Crop> {
    await this.cropRepo.update(id, data);
    return this.findOne(id);
  }

  async updatePredictedHarvest(id: string, predictedDate: Date): Promise<Crop> {
    await this.cropRepo.update(id, { predictedHarvestDate: predictedDate });
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    await this.cropRepo.delete(id);
  }
}
