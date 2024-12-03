import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TournamentModule } from './modules/tournaments/tournament.module';
import { ChampionshipDaysModule } from './modules/championshipDays/championshipDays.module';
import { MatchesModule } from './modules/matches/matches.module';
import { BetsModule } from './modules/bets/bets.module';
import { ConfigurationsModule } from './modules/configurations/configurations.module';
import { SportModule } from './modules/sports/sport.module';
import { EventModule } from './modules/events/events.module';

import { Market } from './entities/paris/v1/Market';
import { Bookmaker } from './entities/paris/v1/Bookmaker';
import { Match } from './entities/paris/v1/Match';
import { Tournament } from './entities/paris/v1/Tournament';
import { Sport } from './entities/paris/v1/Sport';
import { Event } from './entities/paris/v1/Event';

import { OddsService } from './fetch/OddsService';
import { SportService } from './modules/sports/sport.service';
import { EventService } from './modules/events/events.service';
import { Score } from './entities/paris/v1/Score';
import { EventController } from './modules/events/events.controller';

import { DataInitializationService } from './fetch/DataInitializationService';
import { ScheduleModule } from '@nestjs/schedule';

import { ExpertBet } from './entities/paris/v1/ExpertBet';
import { Bet } from './entities/paris/v1/Bet';
import { ExpertMatchesModule } from './modules/expertmatches/expertmatches.module';
import { ExpertBetsModule } from './modules/expertbets/expertbets.module';
import { LoggerUtils } from './utils/LoggerUtils';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306', 10),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      entities: [__dirname + '/entities/paris/v1/**/**.{ts,js}'],
      synchronize: true,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Market, Bookmaker, Match, Tournament, Sport, Event, Score, ExpertBet, Bet]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'defaultSecretKey',
      signOptions: { expiresIn: '1h' },
    }),
    AuthModule,
    UsersModule,
    TournamentModule,
    ChampionshipDaysModule,
    MatchesModule,
    BetsModule,
    ConfigurationsModule,
    SportModule,
    EventModule,
    ExpertMatchesModule,
    ExpertBetsModule, 
  ],
  providers: [OddsService, SportService, EventService, DataInitializationService, LoggerUtils],
  exports: [OddsService, SportService,EventService],
  controllers: [EventController],
})
export class AppModule {}
