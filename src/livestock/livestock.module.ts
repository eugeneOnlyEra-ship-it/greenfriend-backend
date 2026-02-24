import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Animal } from './animal.entity';
import { LivestockService } from './livestock.service';
import { LivestockController } from './livestock.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Animal])],
  providers: [LivestockService],
  controllers: [LivestockController],
  exports: [LivestockService],
})
export class LivestockModule {}
