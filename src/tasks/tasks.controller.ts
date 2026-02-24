import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get('farm/:farmId')
  @ApiOperation({ summary: 'Get all tasks for a farm' })
  getByFarm(@Param('farmId') farmId: string) {
    return this.tasksService.getTasksByFarm(farmId);
  }

  @Get('farm/:farmId/upcoming')
  @ApiOperation({ summary: 'Get upcoming tasks' })
  getUpcoming(@Param('farmId') farmId: string, @Query('days') days?: string) {
    return this.tasksService.getUpcomingTasks(farmId, days ? +days : 7);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Mark a task as completed' })
  complete(@Param('id') id: string) {
    return this.tasksService.completeTask(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a manual task' })
  create(@Body() body: any) {
    return this.tasksService.createTask(body);
  }
}
