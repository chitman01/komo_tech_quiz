import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AppUserWithRole } from './user-request.interface.js';
import type { UserRequest } from './user-request.interface.js';

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AppUserWithRole => {
    const req = ctx.switchToHttp().getRequest<UserRequest>();
    return req.user;
  },
);
