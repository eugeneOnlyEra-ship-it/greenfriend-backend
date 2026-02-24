import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FarmsService } from './farms.service';

@ApiTags('Farms')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('farms')
export class FarmsController {
  constructor(private farmsService: FarmsService) {}

  @Post()
  create(@Request() req, @Body() body: any) {
    return this.farmsService.create(req.user.id, body);
  }

  @Get()
  findAll(@Request() req) {
    return this.farmsService.findByUser(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.farmsService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.farmsService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.farmsService.delete(id);
  }
}
