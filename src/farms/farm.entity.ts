import { Entity, Column, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { User } from '../auth/user.entity';
import { Crop } from '../crops/crop.entity';
import { Animal } from '../livestock/animal.entity';

@Entity('farms')
export class Farm extends BaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  location: string;

  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ type: 'float', nullable: true })
  sizeHectares: number;

  @ManyToOne(() => User, (user) => user.farms)
  user: User;

  @Column()
  userId: string;

  @OneToMany(() => Crop, (crop) => crop.farm)
  crops: Crop[];

  @OneToMany(() => Animal, (animal) => animal.farm)
  animals: Animal[];
}
