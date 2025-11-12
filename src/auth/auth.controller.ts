import { Body, Controller, Get, Post, Req, UseGuards, BadRequestException, Logger, InternalServerErrorException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Request } from 'express';

interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

interface LoginDto {
  email: string;
  password: string;
}

interface AuthRequest extends Request {
  user?: { sub: string } | any;
}

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterDto): Promise<any> {
    return this.authService.register(body.email, body.password, body.name);
  }

  @Post('login')
  async login(@Body() body: LoginDto): Promise<any> {
    return this.authService.login(body.email, body.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async profile(@Req() req: AuthRequest): Promise<any> {
    const userId = req.user?.sub;
    if (!userId) {
      throw new BadRequestException('User not found on request');
    }

    try {
      return await this.authService.profile(userId);
    } catch (err) {
      // Log completo para diagnóstico (revisa consola/terminal)
      this.logger.error(`Failed to fetch profile for user ${userId}`, err?.stack || err?.message || err);
      // DEV: devolver mensaje de error real para depuración local
      // (Quitar o cambiar a mensaje genérico en producción)
      throw new InternalServerErrorException(err?.message || 'Failed to fetch profile. Ver logs del servidor para más detalles.');
    }
  }
}
