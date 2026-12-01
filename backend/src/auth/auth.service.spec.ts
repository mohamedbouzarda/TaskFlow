
import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  // 1. Service creation
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // 2. Successful registration
  it('should register a new user successfully', async () => {
    const registerDto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    const createdUser = {
      id: 1,
      email: 'test@example.com',
      password: 'hashed-password',
    };

    mockPrismaService.user.findUnique.mockResolvedValue(null);
    mockPrismaService.user.create.mockResolvedValue(createdUser);

    const result = await service.register(registerDto);

    expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
      where: { email: registerDto.email },
    });

    expect(mockPrismaService.user.create).toHaveBeenCalledWith({
      data: {
        email: registerDto.email,
        password: expect.any(String),
      },
    });

    expect(
      await bcrypt.compare(
        registerDto.password,
        mockPrismaService.user.create.mock.calls[0][0].data.password,
      ),
    ).toBe(true);

    expect(result).toEqual({
      message: 'User registered successfully',
      user: {
        id: 1,
        email: 'test@example.com',
      },
    });
  });

  // 3. Registration with an existing email
  it('should throw ConflictException if email already exists', async () => {
    const registerDto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
    });

    await expect(service.register(registerDto)).rejects.toThrow(
      ConflictException,
    );

    expect(mockPrismaService.user.create).not.toHaveBeenCalled();
  });

  // 4. Successful login
  it('should login successfully with valid credentials', async () => {
    const password = 'Password123!';
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = {
      id: 1,
      email: 'test@example.com',
      password: hashedPassword,
    };

    mockPrismaService.user.findUnique.mockResolvedValue(user);
    mockJwtService.signAsync.mockResolvedValue('fake-access-token');

    const result = await service.login(user.email, password);

    expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
      where: { email: user.email },
    });

    expect(mockJwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });

    expect(result).toEqual({
      message: 'Login successful',
      access_token: 'fake-access-token',
      user: {
        id: user.id,
        email: user.email,
      },
    });
  });

  // 5. Login with a nonexistent user
  it('should throw UnauthorizedException if user does not exist', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login('unknown@example.com', 'Password123!'),
    ).rejects.toThrow(UnauthorizedException);

    expect(mockJwtService.signAsync).not.toHaveBeenCalled();
  });

  // 6. Login with an incorrect password
  it('should throw UnauthorizedException if password is incorrect', async () => {
    const hashedPassword = await bcrypt.hash('CorrectPassword123!', 12);

    const user = {
      id: 1,
      email: 'test@example.com',
      password: hashedPassword,
    };

    mockPrismaService.user.findUnique.mockResolvedValue(user);

    await expect(
      service.login(user.email, 'WrongPassword123!'),
    ).rejects.toThrow(UnauthorizedException);

    expect(mockJwtService.signAsync).not.toHaveBeenCalled();
  });
});
