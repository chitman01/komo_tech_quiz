import { Module } from '@nestjs/common';
import { InitDataController } from './init-data.controller.js';
import { InitDataService } from './init-data.service.js';

@Module({
  controllers: [InitDataController],
  providers: [InitDataService],
})
export class InitDataModule {}
