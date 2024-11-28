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

import { Market } from './entities/paris/v1/Market';
import { Bookmaker } from './entities/paris/v1/Bookmaker';
import { Match } from './entities/paris/v1/Match';
import { Tournament } from './entities/paris/v1/Tournament';
import { OddsService } from './fetch/OddsService';

import { SportModule } from './modules/sports/sport.module';
import { SportService } from './modules/sports/sport.service';
import { Sport } from 'src/entities/paris/v1/Sport';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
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
    TypeOrmModule.forFeature([Market, Bookmaker, Match, Tournament, Sport]), // Enregistrez vos entités ici
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'defaultSecretKey',
      signOptions: { expiresIn: '1h' },
    }),

    // Modules spécifiques à l'application
    AuthModule,
    TournamentModule,
    ChampionshipDaysModule,
    MatchesModule,
    BetsModule,
    ConfigurationsModule,
    UsersModule,
    SportModule,
  ],
  providers: [OddsService,SportService], // OddsService est un provider
  exports: [OddsService,SportService], // OddsService est exporté si nécessaire ailleurs
})
export class AppModule {}
