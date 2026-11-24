import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UserMiddleware } from './common/user.middleware.js';
import { DeferralRequestsModule } from './deferral-requests/deferral-requests.module.js';
import { EquipmentModule } from './equipment/equipment.module.js';
import { InitDataModule } from './init-data/init-data.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, EquipmentModule, DeferralRequestsModule, InitDataModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserMiddleware).forRoutes('*');
  }
}
