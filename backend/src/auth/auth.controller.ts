import { Body, Controller, Post, UseGuards, Request, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';

// DTOs (Data Transfer Objects) for validation
class RegisterDto {
    @IsEmail() @IsNotEmpty() email: string;
    @IsString() @MinLength(6) password: string;
    @IsString() @IsNotEmpty() firstName: string;
    @IsString() @IsNotEmpty() lastName: string;
    @IsEnum(UserRole) @IsNotEmpty() role: UserRole;
}

class LoginDto {
    @IsEmail() @IsNotEmpty() email: string;
    @IsString() @IsNotEmpty() password: string;
}

class RefreshDto {
    @IsString() @IsNotEmpty() refreshToken: string;
}

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('register')
    async register(@Body() registerDto: RegisterDto) {
        return this.authService.register(
            registerDto.email,
            registerDto.password,
            registerDto.role,
            registerDto.firstName,
            registerDto.lastName
        );
    }

    @HttpCode(HttpStatus.OK)
    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto.email, loginDto.password);
    }

    @HttpCode(HttpStatus.OK)
    @Post('refresh')
    async refresh(@Body() refreshDto: RefreshDto) {
        return this.authService.refresh(refreshDto.refreshToken);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('profile')
    // Returns the validated user object from the JWT strategy
    getProfile(@Request() req) {
        return req.user;
    }
}