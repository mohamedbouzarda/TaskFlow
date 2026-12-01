import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

describe('TasksController', () => {
  let controller: TasksController;

  const mockTasksService = {
    getTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return tasks belonging to the authenticated user', async () => {
  const fakeTasks = [
    { id: 1, title: 'Learn NestJS', userId: 5 },
    { id: 2, title: 'Learn Jest', userId: 5 },
  ];

  mockTasksService.getTasks.mockResolvedValue(fakeTasks);

  const req = {
    user: {
      userId: 5,
      email: 'test@example.com',
    },
  } as any;

  const result = await controller.getTasks(req);

  expect(mockTasksService.getTasks).toHaveBeenCalledWith(5);
  expect(result).toEqual(fakeTasks);
});

it('should create a task for the authenticated user', async () => {
  const createTaskDto = {
    title: 'Learn Jest',
  };

  const createdTask = {
    id: 3,
    title: 'Learn Jest',
    userId: 5,
  };

  mockTasksService.createTask.mockResolvedValue(createdTask);

  const req = {
    user: {
      userId: 5,
      email: 'test@example.com',
    },
  } as any;

  const result = await controller.createTask(createTaskDto, req);

  expect(mockTasksService.createTask).toHaveBeenCalledWith(
    createTaskDto,
    5,
  );

  expect(result).toEqual(createdTask);
});

it('should delete a task belonging to the authenticated user', async () => {
  const deletedTask = {
    id: 1,
    title: 'Learn NestJS',
    userId: 5,
  };

  mockTasksService.deleteTask.mockResolvedValue(deletedTask);

  const req = {
    user: {
      userId: 5,
      email: 'test@example.com',
    },
  } as any;

  const result = await controller.deleteTask(1, req);

  expect(mockTasksService.deleteTask).toHaveBeenCalledWith(1, 5);

  expect(result).toEqual(deletedTask);
});
it('should update a task belonging to the authenticated user', async () => {
  const updateTaskDto = {
    title: 'Learn advanced Jest',
  };

  const updatedTask = {
    id: 1,
    title: 'Learn advanced Jest',
    userId: 5,
  };

  mockTasksService.updateTask.mockResolvedValue(updatedTask);

  const req = {
    user: {
      userId: 5,
      email: 'test@example.com',
    },
  } as any;

  const result = await controller.updateTask(1, updateTaskDto, req);

  expect(mockTasksService.updateTask).toHaveBeenCalledWith(
    1,
    updateTaskDto,
    5,
  );

  expect(result).toEqual(updatedTask);
});
});