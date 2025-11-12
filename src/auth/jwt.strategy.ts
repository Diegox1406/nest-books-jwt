import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.warn(
        'JWT_SECRET usando valor por defecto',
      );
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret || 'fallback_development_secret',
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    this.logger.debug(`JWT payload recibido: ${JSON.stringify(payload)}`);

    if (!payload?.sub) {
      throw new UnauthorizedException('JWT inválido o sin "sub"');
    }

    return { sub: payload.sub, email: payload.email };
  }
}
