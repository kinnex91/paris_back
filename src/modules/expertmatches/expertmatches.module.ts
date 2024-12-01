// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Tournament } from '../../entities/paris/v1/Tournament'; // Import Tournament entity
import { ExpertMatchesService } from './expertmatches.service';
import { ExpertMatchesController } from './expertmatches.controller';
import { TournamentService } from '../tournaments/tournament.service'; // Import TournamentService
import { Event } from 'src/entities/paris/v1/Event';
import { ExpertBet } from 'src/entities/paris/v1/ExpertBet';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event,ExpertBet,  Tournament]), // Register Match and Tournament entities
  ],
  controllers: [ExpertMatchesController],
  providers: [ExpertMatchesService, TournamentService], // Register MatchesService and TournamentService
})
export class ExpertMatchesModule {}
