import { Controller, Get } from '@nestjs/common';
import { InitDataService } from './init-data.service.js';

@Controller('init-data')
export class InitDataController {
  constructor(private readonly initDataService: InitDataService) {}

  @Get()
  getInitData() {
    return this.initDataService.getInitData();
  }
}
