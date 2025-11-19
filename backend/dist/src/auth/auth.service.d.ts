import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { UserRole } from '@prisma/client';
export declare class AuthService {
    private usersService;
    private jwtService;
    private prisma;
    private readonly logger;
    constructor(usersService: UsersService, jwtService: JwtService, prisma: PrismaService);
    register(email: string, passwordPlain: string, role: UserRole, firstName: string, lastName: string): Promise<{
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    validateUser(email: string, pass: string): Promise<any>;
    login(email: string, pass: string): Promise<{
        user: {
            id: any;
            email: any;
            role: any;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    private generateRefreshToken;
    refresh(oldRefreshToken: string): Promise<{
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
        accessToken: string;
        refreshToken: string;
    }>;
}
