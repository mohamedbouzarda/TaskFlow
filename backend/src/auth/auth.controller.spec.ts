
import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  // 1. Controller creation
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // 2. Registration
  it('should register a user', async () => {
    const registerDto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    const expectedResult = {
      message: 'User registered successfully',
      user: {
        id: 1,
        email: 'test@example.com',
      },
    };

    mockAuthService.register.mockResolvedValue(expectedResult);

    const result = await controller.register(registerDto);

    expect(mockAuthService.register).toHaveBeenCalledWith(registerDto);
    expect(result).toEqual(expectedResult);
  });

  // 3. Login
  it('should login a user', async () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    const expectedResult = {
      message: 'Login successful',
      access_token: 'fake-access-token',
      user: {
        id: 1,
        email: 'test@example.com',
      },
    };

    mockAuthService.login.mockResolvedValue(expectedResult);

    const result = await controller.login(loginDto);

    expect(mockAuthService.login).toHaveBeenCalledWith(
      loginDto.email,
      loginDto.password,
    );

    expect(result).toEqual(expectedResult);
  });
});
