import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { Task } from './task.entity';
import { Crop } from '../crops/crop.entity';
import { Animal } from '../livestock/animal.entity';
import { Farm } from '../farms/farm.entity';
import { RemindersModule } from '../reminders/reminders.module';
import { WeatherModule } from '../weather/weather.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, Crop, Animal, Farm]),
    RemindersModule,
    WeatherModule,
  ],
  providers: [TasksService],
  controllers: [TasksController],
  exports: [TasksService],
})
export class TasksModule {}
