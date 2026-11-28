import { Body, Controller, Delete, Get, HttpCode, Param, Patch } from '@nestjs/common';
import { z } from 'zod';
import { EquipmentService } from './equipment.service.js';

const idSchema = z.coerce.number().int().positive();

const updateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  location: z.string().min(1).max(60).optional(),
  nextDueDate: z.string().date().optional(),
  statusId: z.number().int().positive().optional(),
});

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

  @Patch(':id')
  update(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updateSchema }) body: z.infer<typeof updateSchema>,
  ) {
    return this.equipment.update(id, body);
  }

  @Patch(':id/cancel-deferral')
  cancelDeferral(@Param('id', { schema: idSchema }) id: number) {
    return this.equipment.cancelDeferral(id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', { schema: idSchema }) id: number) {
    return this.equipment.remove(id);
  }
}
