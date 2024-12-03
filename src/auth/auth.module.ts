
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthMailGenerator } from './mailtemplate/auth.mailgenerator';
import { User } from '../entities/paris/v1/User';
import { JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { GoogleStrategy } from './strategies/google.strategy';
import { JwtModule } from '@nestjs/jwt';
import { LoggerUtils } from 'src/utils/LoggerUtils';

@Module({
  imports: [TypeOrmModule.forFeature([User]), PassportModule,
  JwtModule.register({
    secret: process.env.JWT_SECRET,
    signOptions: { expiresIn: '1h' },
  })],
  controllers: [AuthController],
  providers: [AuthService, JwtService,GoogleStrategy,AuthMailGenerator, LoggerUtils],
  exports: [AuthService], // Export the service so it can be used in other modules
})
export class AuthModule {}


