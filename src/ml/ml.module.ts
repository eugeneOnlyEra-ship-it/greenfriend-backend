import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MlService } from './ml.service';
import { MlController } from './ml.controller';
import { Crop } from '../crops/crop.entity';
import { CropsModule } from '../crops/crops.module';

@Module({
  imports: [TypeOrmModule.forFeature([Crop]), CropsModule],
  providers: [MlService],
  controllers: [MlController],
})
export class MlModule {}
