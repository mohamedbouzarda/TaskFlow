
import { TasksService } from './tasks.service';
import { jest } from '@jest/globals';

describe('TasksService', () => {
  let service: TasksService;

  const mockPrismaService = {
    task: {
      findMany: jest.fn(),
      create: jest.fn(),
      findFirst: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new TasksService(mockPrismaService as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return tasks belonging to a user', async () => {
    const fakeTasks = [
      { id: 1, title: 'Learn NestJS', userId: 5 },
      { id: 2, title: 'Learn Jest', userId: 5 },
    ];

    mockPrismaService.task.findMany.mockResolvedValue(fakeTasks);

    const result = await service.getTasks(5);

    expect(mockPrismaService.task.findMany).toHaveBeenCalledWith({
      where: { userId: 5 },
    });

    expect(result).toEqual(fakeTasks);
  });

it('should create a task with default values', async () => {
  const createTaskDto = {
    title: 'Learn Jest',
  };

  const createdTask = {
    id: 3,
    title: 'Learn Jest',
    status: 'À faire',
    dueDate: '',
    priority: 'Moyenne',
    userId: 5,
  };

  mockPrismaService.task.create.mockResolvedValue(createdTask);

  const result = await service.createTask(createTaskDto, 5);

  expect(mockPrismaService.task.create).toHaveBeenCalledWith({
    data: {
      title: 'Learn Jest',
      status: 'À faire',
      dueDate: '',
      priority: 'Moyenne',
      userId: 5,
    },
  });

  expect(result).toEqual(createdTask);
});

it('should delete a task belonging to a user', async () => {
  const existingTask = {
    id: 1,
    title: 'Learn NestJS',
    userId: 5,
  };

  const deletedTask = existingTask;

  mockPrismaService.task.findFirst.mockResolvedValue(existingTask);
  mockPrismaService.task.delete.mockResolvedValue(deletedTask);

  const result = await service.deleteTask(1, 5);

  expect(mockPrismaService.task.findFirst).toHaveBeenCalledWith({
    where: {
      id: 1,
      userId: 5,
    },
  });

  expect(mockPrismaService.task.delete).toHaveBeenCalledWith({
    where: { id: 1 },
  });

  expect(result).toEqual(deletedTask);
});

it('should throw NotFoundException when task does not belong to user', async () => {
  mockPrismaService.task.findFirst.mockResolvedValue(null);

  await expect(service.deleteTask(1, 10)).rejects.toThrow(
    'Tâche introuvable',
  );

  expect(mockPrismaService.task.delete).not.toHaveBeenCalled();
});
it('should update a task belonging to a user', async () => {
  const existingTask = {
    id: 1,
    title: 'Learn NestJS',
    userId: 5,
  };

  const updatedTask = {
    id: 1,
    title: 'Learn Jest',
    userId: 5,
  };

  const updateTaskDto = {
    title: 'Learn Jest',
  };

  mockPrismaService.task.findFirst.mockResolvedValue(existingTask);
  mockPrismaService.task.update.mockResolvedValue(updatedTask);

  const result = await service.updateTask(1, updateTaskDto, 5);

  expect(mockPrismaService.task.findFirst).toHaveBeenCalledWith({
    where: {
      id: 1,
      userId: 5,
    },
  });

  expect(mockPrismaService.task.update).toHaveBeenCalledWith({
    where: { id: 1 },
    data: updateTaskDto,
  });

  expect(result).toEqual(updatedTask);
});
it('should throw NotFoundException when task does not belong to user', async () => {
  mockPrismaService.task.findFirst.mockResolvedValue(null);

  const updateTaskDto = {
    title: 'Learn Jest',
  };

  await expect(
    service.updateTask(1, updateTaskDto, 10),
  ).rejects.toThrow('Tâche introuvable');

  expect(mockPrismaService.task.update).not.toHaveBeenCalled();
});

});
