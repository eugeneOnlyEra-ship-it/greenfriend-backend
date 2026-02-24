import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Farm } from '../farms/farm.entity';
import { Crop } from '../crops/crop.entity';
import { Animal } from '../livestock/animal.entity';

export enum TaskType {
  WATERING = 'watering',
  SPRAYING = 'spraying',
  FERTILIZING = 'fertilizing',
  HARVESTING = 'harvesting',
  VACCINATION = 'vaccination',
  FEEDING = 'feeding',
  HEALTH_CHECK = 'health_check',
  CUSTOM = 'custom',
}

export enum TaskStatus {
  PENDING = 'pending',
  REMINDED = 'reminded',
  COMPLETED = 'completed',
  SKIPPED = 'skipped',
}

@Entity('tasks')
export class Task extends BaseEntity {
  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'enum', enum: TaskType })
  type: TaskType;

  @Column({ type: 'enum', enum: TaskStatus, default: TaskStatus.PENDING })
  status: TaskStatus;

  @Column({ type: 'timestamp' })
  dueDate: Date;

  @Column({ type: 'boolean', default: false })
  reminderSent: boolean;

  @Column({ type: 'boolean', default: false })
  weatherTriggered: boolean;

  @Column({ nullable: true })
  weatherNote: string;

  @ManyToOne(() => Farm)
  farm: Farm;

  @Column()
  farmId: string;

  @ManyToOne(() => Crop, (crop) => crop.tasks, { nullable: true })
  crop: Crop;

  @Column({ nullable: true })
  cropId: string;

  @ManyToOne(() => Animal, (animal) => animal.tasks, { nullable: true })
  animal: Animal;

  @Column({ nullable: true })
  animalId: string;
}
