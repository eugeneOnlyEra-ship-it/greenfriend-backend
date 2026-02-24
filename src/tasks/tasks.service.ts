import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, Not } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { Task, TaskType, TaskStatus } from './task.entity';
import { Crop, CropStatus } from '../crops/crop.entity';
import { Animal } from '../livestock/animal.entity';
import { Farm } from '../farms/farm.entity';
import { RemindersService } from '../reminders/reminders.service';
import { WeatherService } from '../weather/weather.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    @InjectRepository(Crop) private cropRepo: Repository<Crop>,
    @InjectRepository(Animal) private animalRepo: Repository<Animal>,
    @InjectRepository(Farm) private farmRepo: Repository<Farm>,
    private remindersService: RemindersService,
    private weatherService: WeatherService,
  ) {}

  @Cron('0 6 * * *')
  async generateDailyTasks() {
    this.logger.log('⚙️  Running daily task generation...');
    const crops = await this.cropRepo.find({
      where: { status: Not(CropStatus.HARVESTED) },
      relations: ['farm'],
    });
    for (const crop of crops) await this.generateCropTasks(crop);

    const animals = await this.animalRepo.find({ relations: ['farm'] });
    for (const animal of animals) await this.generateAnimalTasks(animal);

    this.logger.log('✅  Daily task generation complete');
  }

  @Cron('0 7 * * *')
  async sendDailyReminders() {
    this.logger.log('📱  Sending daily reminders...');
    const today = new Date();
    today.setHours(23, 59, 59);

    const pendingTasks = await this.taskRepo.find({
      where: { status: TaskStatus.PENDING, reminderSent: false, dueDate: LessThanOrEqual(today) },
      relations: ['farm', 'farm.user'],
    });

    for (const task of pendingTasks) {
      const user = task.farm?.user;
      if (!user?.phone) continue;

      if (task.farm.latitude && task.farm.longitude &&
        [TaskType.WATERING, TaskType.SPRAYING].includes(task.type)) {
        const weather = await this.weatherService.getCurrentWeather(task.farm.latitude, task.farm.longitude);
        const alert = this.weatherService.generateWeatherAlert(weather);

        if ((task.type === TaskType.WATERING && alert.shouldSkipWatering) ||
          (task.type === TaskType.SPRAYING && alert.shouldSkipSpraying)) {
          await this.taskRepo.update(task.id, {
            status: TaskStatus.SKIPPED,
            weatherTriggered: true,
            weatherNote: alert.message,
            reminderSent: true,
          });
          const msg = this.remindersService.buildWeatherAlertMessage(
            task.farm.name,
            `Task "${task.title}" auto-skipped. ${alert.message}`,
          );
          await this.remindersService.sendSms(user.phone, msg);
          continue;
        }
      }

      const msg = this.remindersService.buildTaskReminderMessage(task.title, task.farm.name, task.dueDate);
      const sent = await this.remindersService.sendSms(user.phone, msg);
      if (sent) await this.taskRepo.update(task.id, { reminderSent: true, status: TaskStatus.REMINDED });
    }

    this.logger.log(`✅  Reminders sent`);
  }

  @Cron('0 8 * * *')
  async checkHarvestReadiness() {
    const today = new Date();
    const crops = await this.cropRepo.find({
      where: { status: CropStatus.GROWING },
      relations: ['farm', 'farm.user'],
    });

    for (const crop of crops) {
      const harvestDate = crop.predictedHarvestDate || crop.expectedHarvestDate;
      if (!harvestDate) continue;

      const daysUntil = Math.ceil((new Date(harvestDate).getTime() - today.getTime()) / 86400000);
      if (daysUntil <= 3 && daysUntil >= 0) {
        await this.cropRepo.update(crop.id, { status: CropStatus.READY_TO_HARVEST });
        const user = crop.farm?.user;
        if (user?.phone) {
          const msg = this.remindersService.buildHarvestReadyMessage(crop.name, crop.farm.name);
          await this.remindersService.sendSms(user.phone, msg);
        }
      }
    }
  }

  private async generateCropTasks(crop: Crop) {
    const today = new Date();

    const lastWatering = await this.taskRepo.findOne({
      where: { cropId: crop.id, type: TaskType.WATERING },
      order: { dueDate: 'DESC' },
    });
    const daysSinceWatering = lastWatering
      ? Math.floor((today.getTime() - new Date(lastWatering.dueDate).getTime()) / 86400000)
      : crop.wateringIntervalDays;

    if (daysSinceWatering >= crop.wateringIntervalDays) {
      await this.createTask({
        title: `Water ${crop.name}`,
        type: TaskType.WATERING,
        farmId: crop.farmId,
        cropId: crop.id,
        dueDate: today,
        description: `Scheduled watering for ${crop.name}`,
      });
    }

    const lastSpraying = await this.taskRepo.findOne({
      where: { cropId: crop.id, type: TaskType.SPRAYING },
      order: { dueDate: 'DESC' },
    });
    const daysSinceSpraying = lastSpraying
      ? Math.floor((today.getTime() - new Date(lastSpraying.dueDate).getTime()) / 86400000)
      : crop.sprayingIntervalDays;

    if (daysSinceSpraying >= crop.sprayingIntervalDays) {
      await this.createTask({
        title: `Spray ${crop.name}`,
        type: TaskType.SPRAYING,
        farmId: crop.farmId,
        cropId: crop.id,
        dueDate: today,
        description: `Scheduled spraying for ${crop.name}`,
      });
    }
  }

  private async generateAnimalTasks(animal: Animal) {
    const today = new Date();
    if (!animal.nextVaccinationDate) return;

    const daysUntil = Math.ceil((new Date(animal.nextVaccinationDate).getTime() - today.getTime()) / 86400000);
    if (daysUntil <= 7 && daysUntil > 0) {
      const existing = await this.taskRepo.findOne({
        where: { animalId: animal.id, type: TaskType.VACCINATION, status: TaskStatus.PENDING },
      });
      if (!existing) {
        await this.createTask({
          title: `Vaccinate ${animal.name} (${animal.type})`,
          type: TaskType.VACCINATION,
          farmId: animal.farmId,
          animalId: animal.id,
          dueDate: new Date(animal.nextVaccinationDate),
          description: `Vaccination due in ${daysUntil} days for ${animal.count} ${animal.type}(s)`,
        });
      }
    }
  }

  async createTask(data: Partial<Task>): Promise<Task> {
    const task = this.taskRepo.create(data);
    return this.taskRepo.save(task);
  }

  async getTasksByFarm(farmId: string): Promise<Task[]> {
    return this.taskRepo.find({
      where: { farmId },
      order: { dueDate: 'ASC' },
      relations: ['crop', 'animal'],
    });
  }

  async completeTask(taskId: string): Promise<Task> {
    await this.taskRepo.update(taskId, { status: TaskStatus.COMPLETED });
    return this.taskRepo.findOne({ where: { id: taskId } });
  }

  async getUpcomingTasks(farmId: string, days: number = 7): Promise<Task[]> {
    const future = new Date();
    future.setDate(future.getDate() + days);
    return this.taskRepo
      .createQueryBuilder('task')
      .where('task.farmId = :farmId', { farmId })
      .andWhere('task.dueDate <= :future', { future })
      .andWhere('task.status != :completed', { completed: TaskStatus.COMPLETED })
      .orderBy('task.dueDate', 'ASC')
      .getMany();
  }
}
