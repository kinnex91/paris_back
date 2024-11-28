// src/modules/sports/sport.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SportService } from './sport.service';
import { SportController } from './sport.controller';
import { Sport } from 'src/entities/paris/v1/Sport';


@Module({
  imports: [
    TypeOrmModule.forFeature([Sport]), // Register Sport entity
  ],
  providers: [SportService],
  controllers: [SportController], // Add controller here
  exports: [SportService],
})
export class SportModule {}
