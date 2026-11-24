import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import type { NextFunction, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import type { UserRequest } from './user-request.interface.js';

@Injectable()
export class UserMiddleware implements NestMiddleware {
  constructor(private readonly prisma: PrismaService) {}

  async use(req: UserRequest, _res: Response, next: NextFunction) {
    const header = req.headers['x-user-id'];
    const userId = header ? Number(header) : NaN;

    if (isNaN(userId) || userId <= 0) {
      throw new UnauthorizedException('X-User-Id header is required');
    }

    const user = await this.prisma.appUser.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!user) {
      throw new UnauthorizedException(`User ${userId} not found`);
    }
    if (!user.isActive) {
      throw new UnauthorizedException(`User ${userId} is inactive`);
    }

    req.user = user;
    next();
  }
}
