import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
  Req,
} from '@nestjs/common';

import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { Request } from 'express';

type AuthenticatedRequest = Request & {
  user: {
    userId: number;
    email: string;
  };
};
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

@Get()
getTasks(@Req() req: AuthenticatedRequest) {
  return this.tasksService.getTasks(req.user.userId);
}

@Post()
createTask(
  @Body() createTaskDto: CreateTaskDto,
  @Req() req: AuthenticatedRequest,
) {
  return this.tasksService.createTask(
    createTaskDto,
    req.user.userId,
  );
}

@Delete(':id')
deleteTask(
  @Param('id', ParseIntPipe) id: number,
  @Req() req: AuthenticatedRequest,
) {
  return this.tasksService.deleteTask(
    id,
    req.user.userId,
  );
}

@Patch(':id')
updateTask(
  @Param('id', ParseIntPipe) id: number,
  @Body() updateTaskDto: UpdateTaskDto,
  @Req() req: AuthenticatedRequest,
) {
  return this.tasksService.updateTask(
    id,
    updateTaskDto,
    req.user.userId,
  );
}
}