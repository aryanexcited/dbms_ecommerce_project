import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /** Find a user by email */
  async findOne(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  /** Find a user by ID */
  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  /** Create a new user */
  async create(email: string, passwordPlain: string, role: UserRole, firstName: string, lastName: string) {
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        firstName,
        lastName,
      },
      select: { // Only return safe user data
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
      }
    });
  }
}