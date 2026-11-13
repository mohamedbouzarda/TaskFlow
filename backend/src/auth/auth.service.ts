
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
  private readonly prisma: PrismaService,
  private readonly jwtService: JwtService,
) {}
  async register(registerDto: RegisterDto) {
  const existingUser = await this.prisma.user.findUnique({
    where: {
      email: registerDto.email,
    },
  });
    if (existingUser) {
    throw new ConflictException('Email already exists');
  }

    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    const user = await this.prisma.user.create({
  data: {
    email: registerDto.email,
    password: hashedPassword,
  },
});
  return {
    message: 'User registered successfully',
    user: {
      id: user.id,
      email: user.email,
    },
  };
}

async login(email: string, password: string) {

    const user = await this.prisma.user.findUnique({
        where: { email },
   
  });
  
  if (!user) {
    throw new UnauthorizedException('Invalid credentials');
  }


  const isPasswordValid = await bcrypt.compare(
    password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new UnauthorizedException('Invalid credentials');
  }
  const payload = {
  sub: user.id,
  email: user.email,
};

const accessToken = await this.jwtService.signAsync(payload);

return {
  message: 'Login successful',
  access_token: accessToken,
  user: {
    id: user.id,
    email: user.email,
  },
};
}


}