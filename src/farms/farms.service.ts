import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Farm } from './farm.entity';

@Injectable()
export class FarmsService {
  constructor(@InjectRepository(Farm) private farmRepo: Repository<Farm>) {}

  async create(userId: string, data: Partial<Farm>): Promise<Farm> {
    const farm = this.farmRepo.create({ ...data, userId });
    return this.farmRepo.save(farm);
  }

  async findByUser(userId: string): Promise<Farm[]> {
    return this.farmRepo.find({
      where: { userId },
      relations: ['crops', 'animals'],
    });
  }

  async findOne(id: string): Promise<Farm> {
    return this.farmRepo.findOne({ where: { id }, relations: ['crops', 'animals'] });
  }

  async update(id: string, data: Partial<Farm>): Promise<Farm> {
    await this.farmRepo.update(id, data);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    await this.farmRepo.delete(id);
  }
}
