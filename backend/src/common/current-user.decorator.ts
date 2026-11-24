import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AppUser } from '@prisma/client';
import type { UserRequest } from './user-request.interface.js';

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AppUser => {
    const req = ctx.switchToHttp().getRequest<UserRequest>();
    return req.user;
  },
);
