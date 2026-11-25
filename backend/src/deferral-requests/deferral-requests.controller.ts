import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import type { AppUserWithRole } from '../common/user-request.interface.js';
import { z } from 'zod';
import { CurrentUser } from '../common/current-user.decorator.js';
import { DeferralRequestsService } from './deferral-requests.service.js';

const idSchema = z.coerce.number().int().positive();

const createSchema = z.object({
  equipmentId: z.number().int().positive(),
  requestedDate: z.string().date(),
  reason: z.string().min(1).max(2000),
});

const reviewSchema = z.object({
  note: z.string().max(500).optional(),
});

@Controller('deferral-requests')
export class DeferralRequestsController {
  constructor(private readonly service: DeferralRequestsService) {}

  @Get()
  findAll(@CurrentUser() user: AppUserWithRole) {
    return this.service.findAll(user);
  }

  @Post()
  create(
    @Body({ schema: createSchema }) body: z.infer<typeof createSchema>,
    @CurrentUser() user: AppUserWithRole,
  ) {
    return this.service.create(user, body);
  }

  @Patch(':id/approve')
  @HttpCode(200)
  approve(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: reviewSchema }) body: z.infer<typeof reviewSchema>,
    @CurrentUser() user: AppUserWithRole,
  ) {
    return this.service.approve(id, user, body.note);
  }

  @Patch(':id/reject')
  @HttpCode(200)
  reject(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: reviewSchema }) body: z.infer<typeof reviewSchema>,
    @CurrentUser() user: AppUserWithRole,
  ) {
    return this.service.reject(id, user, body.note);
  }
}
