import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { Farm } from '../farms/farm.entity';
import { Task } from '../tasks/task.entity';
import { Crop } from '../crops/crop.entity';
import { Animal } from '../livestock/animal.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Farm, Task, Crop, Animal])],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
