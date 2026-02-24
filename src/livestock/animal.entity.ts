import { Entity, Column, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Farm } from '../farms/farm.entity';
import { Task } from '../tasks/task.entity';

export enum AnimalType {
  CATTLE = 'cattle',
  GOAT = 'goat',
  SHEEP = 'sheep',
  POULTRY = 'poultry',
  PIG = 'pig',
  OTHER = 'other',
}

@Entity('animals')
export class Animal extends BaseEntity {
  @Column()
  name: string;

  @Column({ type: 'enum', enum: AnimalType })
  type: AnimalType;

  @Column({ type: 'int', default: 1 })
  count: number;

  @Column({ type: 'date', nullable: true })
  birthDate: Date;

  @Column({ type: 'date', nullable: true })
  lastVaccinationDate: Date;

  @Column({ type: 'int', default: 180 })
  vaccinationIntervalDays: number;

  @Column({ type: 'date', nullable: true })
  nextVaccinationDate: Date;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => Farm, (farm) => farm.animals)
  farm: Farm;

  @Column()
  farmId: string;

  @OneToMany(() => Task, (task) => task.animal)
  tasks: Task[];
}
