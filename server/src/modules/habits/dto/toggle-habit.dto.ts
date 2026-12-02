import { IsBoolean, IsDateString } from "class-validator";

export class ToggleHabitDto {
    @IsDateString()
    date: string;

    @IsBoolean()
    completed: boolean;
}