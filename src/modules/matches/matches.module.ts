// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from '../../entities/paris/v1/Match';
import { Tournament } from '../../entities/paris/v1/Tournament'; // Import Tournament entity
import { MatchesService } from './matches.service';
import { MatchesController } from './matches.controller';
import { TournamentService } from '../tournaments/tournament.service'; // Import TournamentService

@Module({
  imports: [
    TypeOrmModule.forFeature([Match, Tournament]), // Register Match and Tournament entities
  ],
  controllers: [MatchesController],
  providers: [MatchesService, TournamentService], // Register MatchesService and TournamentService
})
export class MatchesModule {}
