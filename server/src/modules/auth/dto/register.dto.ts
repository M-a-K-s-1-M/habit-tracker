import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator'

export class RegisterDto {
    @IsEmail({}, { message: 'Некорректный email' })
    email: string;

    @IsString()
    @MinLength(6, { message: 'Минимальная длина пароля - 6 символов' })
    @MaxLength(72, { message: 'Пароль слишком длинный' })
    password: string;
}