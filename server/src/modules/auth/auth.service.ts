import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { createHash, randomBytes } from 'crypto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwt: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existing = await this.prisma.user.findUnique({
            where: {
                email: dto.email,
            }
        })

        if (existing) {
            throw new Error('Пользователь с таким email уже существует');
        }

        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                password: passwordHash,
            }
        })

        return this.issueTokens(user.id, user.email)
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email,
            }
        })

        if (!user) {
            throw new Error('Неверный логин или пароль');
        }

        const validPassowrd = await bcrypt.compare(dto.password, user.password);

        if (!validPassowrd) {
            throw new Error('Неверный логин или пароль');
        }

        return this.issueTokens(user.id, user.email)
    }

    async issueTokens(userId: string, email: string) {
        const accessToken = this.jwt.sign(
            { sub: userId, email },
            { expiresIn: '15m' },
        );

        const refreshToken = randomBytes(64).toString('hex');
        const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await this.prisma.refreshToken.create({
            data: { tokenHash, expiresAt, userId }
        })

        return { accessToken, refreshToken }
    }
}
