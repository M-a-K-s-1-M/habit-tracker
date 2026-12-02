import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { HabitsService } from './habits.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { ToggleHabitDto } from './dto/toggle-habit.dto';


@UseGuards(JwtAuthGuard)
@Controller('habits')
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) { }

  @Post()
  async create(@CurrentUser() user: { userId: string }, @Body() dto: CreateHabitDto) {
    return await this.habitsService.create(user.userId, dto);
  }

  @Get()
  async findAll(@CurrentUser() user: { userId: string }) {
    return await this.habitsService.findAll(user.userId);
  }

  @Get(':id')
  async fineOne(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return await this.habitsService.findOne(id, user.userId);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
    @Body() dto: UpdateHabitDto,
  ) {
    return await this.habitsService.udpate(id, user.userId, dto);
  }

  @Delete(':id')
  async delete(
    @CurrentUser() user: { userId: string },
    @Param('id') habitId: string
  ) {
    return await this.habitsService.remove(habitId, user.userId)
  }

  @Patch(':id/toggle')
  async toggle(
    @CurrentUser() user: { userId: string },
    @Param('id') habitId: string,
    @Body() dto: ToggleHabitDto
  ) {
    return await this.habitsService.toggle(user.userId, habitId, dto)
  }

}
