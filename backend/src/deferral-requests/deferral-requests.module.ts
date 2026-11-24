import { Module } from '@nestjs/common';
import { DeferralRequestsController } from './deferral-requests.controller.js';
import { DeferralRequestsService } from './deferral-requests.service.js';

@Module({
  controllers: [DeferralRequestsController],
  providers: [DeferralRequestsService],
})
export class DeferralRequestsModule {}
