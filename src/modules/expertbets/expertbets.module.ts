import { Module } from '@nestjs/common';
import { ExpertBetsService } from './expertbets.service';
import { ExpertBetsController } from './expertbets.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpertBet } from '../../entities/paris/v1/ExpertBet';
import { AuthModule } from '../../auth/auth.module'; // Import AuthModule
import { AuthService } from '../../auth/auth.service';
import { InactivityMiddleware } from '../../middlewares/inactivity.middleware';
import { Event } from 'src/entities/paris/v1/Event';
import { LoggerUtils } from 'src/utils/LoggerUtils';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExpertBet, Event]), // Register Bet entity
    AuthModule, // Import AuthModule to access AuthService
  ],
  controllers: [ExpertBetsController],
  providers: [ExpertBetsService, LoggerUtils],
})
export class ExpertBetsModule {}
