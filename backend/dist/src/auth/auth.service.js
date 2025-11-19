"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const bcrypt = require("bcryptjs");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma.service");
let AuthService = AuthService_1 = class AuthService {
    constructor(usersService, jwtService, prisma) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async register(email, passwordPlain, role, firstName, lastName) {
        const existingUser = await this.usersService.findOne(email);
        if (existingUser) {
            throw new common_1.BadRequestException('User with this email already exists');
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
    async validateUser(email, pass) {
        const user = await this.usersService.findOne(email);
        if (user && (await bcrypt.compare(pass, user.passwordHash))) {
            const { passwordHash, ...result } = user;
            return result;
        }
        return null;
    }
    async login(email, pass) {
        const user = await this.validateUser(email, pass);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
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
    async generateRefreshToken(userId) {
        const refreshToken = this.jwtService.sign({ sub: userId }, {
            secret: process.env.JWT_SECRET,
            expiresIn: process.env.JWT_REFRESH_EXPIRATION_TIME || '7d',
        });
        const expirationTimeInDays = parseInt((process.env.JWT_REFRESH_EXPIRATION_TIME || '7d').replace('d', '')) || 7;
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + expirationTimeInDays);
        await this.prisma.refreshToken.deleteMany({ where: { userId } });
        return this.prisma.refreshToken.create({
            data: {
                userId,
                token: refreshToken,
                expiresAt,
            }
        });
    }
    async refresh(oldRefreshToken) {
        try {
            const tokenRecord = await this.prisma.refreshToken.findUnique({
                where: { token: oldRefreshToken },
                include: { user: true }
            });
            if (!tokenRecord || new Date() > tokenRecord.expiresAt) {
                throw new common_1.UnauthorizedException('Invalid or expired refresh token');
            }
            const payload = { email: tokenRecord.user.email, sub: tokenRecord.user.id, role: tokenRecord.user.role };
            const newAccessToken = this.jwtService.sign(payload);
            const newRefreshToken = await this.generateRefreshToken(tokenRecord.user.id);
            return {
                user: { id: tokenRecord.user.id, email: tokenRecord.user.email, role: tokenRecord.user.role },
                accessToken: newAccessToken,
                refreshToken: newRefreshToken.token,
            };
        }
        catch (e) {
            this.logger.error(`Refresh token error: ${e.message}`);
            throw new common_1.UnauthorizedException('Invalid token');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map