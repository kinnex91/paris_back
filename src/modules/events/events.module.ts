import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from '../../entities/paris/v1/Event';
import { Sport } from '../../entities/paris/v1/Sport';
import { EventService } from './events.service';
import { EventController } from './events.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Event, Sport])],
  providers: [EventService],
  controllers: [EventController],
  exports: [EventService],
})
export class EventModule {}
