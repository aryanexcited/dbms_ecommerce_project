import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private prisma: PrismaService,
    ) {}

    async register(email: string, passwordPlain: string, role: UserRole, firstName: string, lastName: string) {
        const existingUser = await this.usersService.findOne(email);
        if (existingUser) {
            throw new BadRequestException('User with this email already exists');
        }

        const newUser = await this.usersService.create(email, passwordPlain, role, firstName, lastName);
        
        const payload = { email: newUser.email, sub: newUser.id, role: newUser.role };
        const accessToken = this.jwtService.sign(payload);
        const refreshToken = await this.generateRefreshToken(newUser.id);

        return {
            user: { id: newUser.id, email: newUser.email, role: newUser.role },
            accessToken,
            refreshToken: refreshToken.token,
        };
    }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOne(email);
        if (user && (await bcrypt.compare(pass, user.passwordHash))) {
            // Return user object without the password hash
            const { passwordHash, ...result } = user;
            return result;
        }
        return null;
    }

    async login(email: string, pass: string) {
        const user = await this.validateUser(email, pass);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = { email: user.email, sub: user.id, role: user.role };
        const accessToken = this.jwtService.sign(payload);
        const refreshToken = await this.generateRefreshToken(user.id);

        return {
            user: { id: user.id, email: user.email, role: user.role },
            accessToken,
            refreshToken: refreshToken.token,
        };
    }

    /** Helper to generate and persist a new refresh token */
    private async generateRefreshToken(userId: string) {
        const refreshToken = this.jwtService.sign({ sub: userId }, {
            secret: process.env.JWT_SECRET,
            expiresIn: process.env.JWT_REFRESH_EXPIRATION_TIME || '7d',
        });
        
        const expirationTimeInDays = parseInt((process.env.JWT_REFRESH_EXPIRATION_TIME || '7d').replace('d', '')) || 7;
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + expirationTimeInDays);

        // Invalidate all previous refresh tokens for this user
        await this.prisma.refreshToken.deleteMany({ where: { userId } });
        
        return this.prisma.refreshToken.create({
            data: {
                userId,
                token: refreshToken,
                expiresAt,
            }
        });
    }

    async refresh(oldRefreshToken: string) {
        try {
            const tokenRecord = await this.prisma.refreshToken.findUnique({
                where: { token: oldRefreshToken },
                include: { user: true }
            });

            if (!tokenRecord || new Date() > tokenRecord.expiresAt) {
                throw new UnauthorizedException('Invalid or expired refresh token');
            }

            // Create new access and refresh tokens
            const payload = { email: tokenRecord.user.email, sub: tokenRecord.user.id, role: tokenRecord.user.role };
            const newAccessToken = this.jwtService.sign(payload);
            const newRefreshToken = await this.generateRefreshToken(tokenRecord.user.id);
            
            return {
                user: { id: tokenRecord.user.id, email: tokenRecord.user.email, role: tokenRecord.user.role },
                accessToken: newAccessToken,
                refreshToken: newRefreshToken.token,
            };

        } catch (e) {
            this.logger.error(`Refresh token error: ${e.message}`);
            throw new UnauthorizedException('Invalid token');
        }
    }
}