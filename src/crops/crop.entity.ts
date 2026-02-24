import { Entity, Column, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Farm } from '../farms/farm.entity';
import { Task } from '../tasks/task.entity';

export enum CropStatus {
  PLANTED = 'planted',
  GROWING = 'growing',
  READY_TO_HARVEST = 'ready_to_harvest',
  HARVESTED = 'harvested',
}

@Entity('crops')
export class Crop extends BaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  variety: string;

  @Column({ type: 'date' })
  plantedDate: Date;

  @Column({ type: 'date', nullable: true })
  expectedHarvestDate: Date;

  @Column({ type: 'date', nullable: true })
  predictedHarvestDate: Date;

  @Column({ type: 'float', nullable: true })
  areaHectares: number;

  @Column({ type: 'int', default: 7 })
  sprayingIntervalDays: number;

  @Column({ type: 'int', default: 3 })
  wateringIntervalDays: number;

  @Column({ type: 'enum', enum: CropStatus, default: CropStatus.PLANTED })
  status: CropStatus;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => Farm, (farm) => farm.crops)
  farm: Farm;

  @Column()
  farmId: string;

  @OneToMany(() => Task, (task) => task.crop)
  tasks: Task[];
}
