import { Controller, Get, Post, Patch, Delete, Param, Body, UnauthorizedException } from '@nestjs/common';
import { EventService } from './events.service';
import { Event } from '../../entities/paris/v1/Event';

@Controller('events')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Get('/scores')
  async findAllWithScores(): Promise<Event[]> {
    return this.eventService.findAllWithScores();
  }

  @Get(':id/scores')
  async getScores(@Param('id') id: string) {
    const event = await this.eventService.findOne(id, ['scores']);
    if (!event) {
      throw new Error('Event not found');
    }
    return event.scores;
  }
  
  @Get()
  async findAll(): Promise<Event[]> {
    return this.eventService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Event | null> {
    return this.eventService.findOne(id);
  }

  @Post()
  async create(@Body() eventData: Partial<Event>): Promise<Event> {
    throw new UnauthorizedException("Unauthorisez");
    return this.eventService.create(eventData);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() eventData: Partial<Event>,
  ): Promise<Event> {
    throw new UnauthorizedException("Unauthorisez");
    return this.eventService.update(id, eventData);
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<void> {
    throw new UnauthorizedException("Unauthorisez");
    return this.eventService.delete(id);
  }
}
