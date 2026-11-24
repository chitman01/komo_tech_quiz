import { Controller, Get, Param } from '@nestjs/common';
import { z } from 'zod';
import { EquipmentService } from './equipment.service.js';

const idSchema = z.coerce.number().int().positive();

@Controller('equipment')
export class EquipmentController {
  constructor(private readonly equipment: EquipmentService) {}

  @Get()
  findAll() {
    return this.equipment.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: idSchema }) id: number) {
    return this.equipment.findOne(id);
  }
}
