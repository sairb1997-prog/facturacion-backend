import { Module } from '@nestjs/common';
import { DrizzleRefreshTokenStore } from '../database/refresh-token.store.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { TokenController } from './token.controller.js';
import { LogoutController } from './logout.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuth } from './jwt-auth.provider.js';
import './auth.types.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController, TokenController, LogoutController],
  providers: [JwtAuth, AuthService, DrizzleRefreshTokenStore],
})
export class AuthModule {}