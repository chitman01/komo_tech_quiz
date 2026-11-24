import type { Prisma } from '@prisma/client';
import type { Request } from 'express';

export type AppUserWithRole = Prisma.AppUserGetPayload<{ include: { role: true } }>;

export interface UserRequest extends Request {
  user: AppUserWithRole;
}
