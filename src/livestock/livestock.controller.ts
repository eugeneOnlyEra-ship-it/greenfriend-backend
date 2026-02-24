import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { LivestockService } from './livestock.service';

@ApiTags('Livestock')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('livestock')
export class LivestockController {
  constructor(private livestockService: LivestockService) {}

  @Post()
  create(@Body() body: any) {
    return this.livestockService.create(body);
  }

  @Get('farm/:farmId')
  findByFarm(@Param('farmId') farmId: string) {
    return this.livestockService.findByFarm(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.livestockService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.livestockService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.livestockService.delete(id);
  }
}
