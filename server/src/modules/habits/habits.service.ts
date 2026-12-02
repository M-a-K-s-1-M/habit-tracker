import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { ToggleHabitDto } from './dto/toggle-habit.dto';
import { calculateStreak, getStartOfDayUTC } from './utils/streaks.util';

@Injectable()
export class HabitsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, dto: CreateHabitDto) {
        return await this.prisma.habit.create({
            data: {
                title: dto.title,
                description: dto.description,
                targetDays: dto.targetDays,
                userId,
            },
        });
    }

    async findAll(userId: string) {
        return await this.prisma.habit.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        })
    }

    async findOne(habitId: string, userId: string) {
        const habit = await this.prisma.habit.findUnique({
            where: { id: habitId }
        })

        if (!habit) throw new NotFoundException('Привычка не найдена');
        if (habit.userId !== userId) throw new ForbiddenException('Недостаточно прав');

        return habit;
    }

    async udpate(habitId: string, userId: string, dto: UpdateHabitDto) {
        await this.assertOwnership(userId, habitId)
        return await this.prisma.habit.update({
            where: { id: habitId },
            data: {
                ...dto
            }
        })
    }

    async remove(habitId: string, userId: string) {
        await this.assertOwnership(userId, habitId)
        await this.prisma.habit.delete({
            where: { id: habitId }
        })

        return { success: true, message: 'Привычка успешно удалена.' };
    }

    async toggle(userId: string, habitId: string, dto: ToggleHabitDto) {
        await this.assertOwnership(userId, habitId)

        const date = getStartOfDayUTC(new Date(dto.date));

        return this.prisma.$transaction(async (tx) => {
            await tx.habitLog.upsert({
                where: { habitId_date: { habitId, date } },
                update: { completed: dto.completed },
                create: { habitId, date, completed: dto.completed },
            })

            const logs = await tx.habitLog.findMany({
                where: { habitId },
                select: { date: true, completed: true },
            })

            const { current, longest } = calculateStreak(logs);
            const totalCompleteDays = logs.filter((l) => l.completed).length;

            return tx.habit.update({
                where: { id: habitId },
                data: {
                    currentStreak: current,
                    longestStreak: Math.max(longest, 0),
                    totalCompleteDays,
                    lastComletedDate: dto.completed ? date : undefined,
                }
            })
        })
    }


    private async assertOwnership(userId: string, habitId: string) {
        const habit = await this.prisma.habit.findUnique({
            where: { id: habitId },
            select: { userId: true }
        })

        if (!habit) throw new NotFoundException('Привычка не найдена');
        if (habit.userId !== userId) throw new ForbiddenException('Недостаточно прав');
    }
}
