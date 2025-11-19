import { PrismaService } from '../prisma.service';
import { UserRole } from '@prisma/client';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findOne(email: string): Promise<{
        id: string;
        email: string;
        passwordHash: string;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>;
    findById(id: string): Promise<{
        id: string;
        email: string;
        passwordHash: string;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>;
    create(email: string, passwordPlain: string, role: UserRole, firstName: string, lastName: string): Promise<{
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string;
        lastName: string;
    }>;
}
