import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CropsService } from './crops.service';

@ApiTags('Crops')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('crops')
export class CropsController {
  constructor(private cropsService: CropsService) {}

  @Post()
  create(@Body() body: any) {
    return this.cropsService.create(body);
  }

  @Get('farm/:farmId')
  findByFarm(@Param('farmId') farmId: string) {
    return this.cropsService.findByFarm(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cropsService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.cropsService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.cropsService.delete(id);
  }
}
