import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your_jwt_secret',
    });
  }

  async validate(payload: any) {
    console.log('JWT Strategy - Payload received:', payload);
    console.log('JWT Strategy - payload.sub type:', typeof payload.sub, 'Value:', payload.sub);
    return { userId: payload.sub, username: payload.username, role: payload.role };
  }
}