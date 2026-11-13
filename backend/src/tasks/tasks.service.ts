import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

 async getTasks(userId: number) {
  return this.prisma.task.findMany({
    where: {
      userId: userId,
    },
  });
}

async createTask(createTaskDto: CreateTaskDto, userId: number) {
  return this.prisma.task.create({
    data: {
      title: createTaskDto.title,
      status: createTaskDto.status ?? 'À faire',
      dueDate: createTaskDto.dueDate ?? '',
      priority: createTaskDto.priority ?? 'Moyenne',
      userId: userId,
    },
  });
}

async deleteTask(id: number, userId: number) {
  const task = await this.prisma.task.findFirst({
    where: {
      id: id,
      userId: userId,
    },
  });

  if (!task) {
    throw new NotFoundException('Tâche introuvable');
  }

  return this.prisma.task.delete({
    where: { id },
  });
}

async updateTask(
  id: number,
  updateTaskDto: UpdateTaskDto,
  userId: number,
) {
  const task = await this.prisma.task.findFirst({
    where: {
      id: id,
      userId: userId,
    },
  });

  if (!task) {
    throw new NotFoundException('Tâche introuvable');
  }

  return this.prisma.task.update({
    where: { id },
    data: updateTaskDto,
  });
}
}