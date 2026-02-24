import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Animal } from './animal.entity';

@Injectable()
export class LivestockService {
  constructor(@InjectRepository(Animal) private animalRepo: Repository<Animal>) {}

  async create(data: Partial<Animal>): Promise<Animal> {
    if (data.lastVaccinationDate && data.vaccinationIntervalDays) {
      const next = new Date(data.lastVaccinationDate);
      next.setDate(next.getDate() + data.vaccinationIntervalDays);
      data.nextVaccinationDate = next;
    }
    const animal = this.animalRepo.create(data);
    return this.animalRepo.save(animal);
  }

  async findByFarm(farmId: string): Promise<Animal[]> {
    return this.animalRepo.find({ where: { farmId } });
  }

  async findOne(id: string): Promise<Animal> {
    return this.animalRepo.findOne({ where: { id } });
  }

  async update(id: string, data: Partial<Animal>): Promise<Animal> {
    if (data.lastVaccinationDate && data.vaccinationIntervalDays) {
      const next = new Date(data.lastVaccinationDate);
      next.setDate(next.getDate() + data.vaccinationIntervalDays);
      data.nextVaccinationDate = next;
    }
    await this.animalRepo.update(id, data);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    await this.animalRepo.delete(id);
  }
}
