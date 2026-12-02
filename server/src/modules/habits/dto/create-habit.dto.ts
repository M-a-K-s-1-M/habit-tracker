import { IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";

export class CreateHabitDto {
    @IsString()
    @MinLength(1)
    @MaxLength(100)
    title: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    @MinLength(1)
    description?: string;

    @IsInt()
    @IsOptional()
    @Min(1)
    @Max(365)
    targetDays?: number;
}