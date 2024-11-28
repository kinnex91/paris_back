import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../entities/paris/v1/Event';
import { Sport } from '../../entities/paris/v1/Sport';

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(Sport)
    private readonly sportRepository: Repository<Sport>,
  ) {}

  // Import Events Data
  async importEventsData(eventsData: any[]): Promise<void> {
    try {
      for (const event of eventsData) {
        const existingEvent = await this.eventRepository.findOne({
          where: { id: event.id },
        });

        const sport = await this.sportRepository.findOne({
          where: { key: event.sport_key },
        });

        if (!sport) {
          console.error(`Sport with key '${event.sport_key}' not found.`);
          continue;
        }

        if (existingEvent) {
          // Update existing event
          await this.eventRepository.update(
            { id: event.id },
            {
              sport,
              sportTitle: event.sport_title,
              commenceTime: new Date(event.commence_time),
              homeTeam: event.home_team,
              awayTeam: event.away_team,
            },
          );
        } else {
          // Insert new event
          const newEvent = this.eventRepository.create({
            id: event.id,
            sport,
            sportTitle: event.sport_title,
            commenceTime: new Date(event.commence_time),
            homeTeam: event.home_team,
            awayTeam: event.away_team,
          });
          await this.eventRepository.save(newEvent);
        }
      }
      console.log('Events data imported successfully');
    } catch (error) {
      console.error('Error importing events data:', error.message);
      throw new Error('Failed to import events data');
    }
  }

  // Find all events
  async findAll(): Promise<Event[]> {
    return this.eventRepository.find({ relations: ['sport'] });
  }

  // Find a single event by ID
  async findOne(id: string): Promise<Event | null> {
    return this.eventRepository.findOne({ where: { id }, relations: ['sport'] });
  }

  // Create a new event
  async create(eventData: Partial<Event>): Promise<Event> {
    const sport = await this.sportRepository.findOne({
      where: { key: eventData.sportKey },
    });
    if (!sport) {
      throw new Error(`Sport with key '${eventData.sportKey}' not found.`);
    }
    const newEvent = this.eventRepository.create({ ...eventData, sport });
    return this.eventRepository.save(newEvent);
  }

  // Update an existing event by ID
  async update(id: string, eventData: Partial<Event>): Promise<Event> {
    const existingEvent = await this.findOne(id);
    if (!existingEvent) {
      throw new Error(`Event with ID '${id}' not found.`);
    }
    if (eventData.sportKey) {
      const sport = await this.sportRepository.findOne({
        where: { key: eventData.sportKey },
      });
      if (!sport) {
        throw new Error(`Sport with key '${eventData.sportKey}' not found.`);
      }
      eventData.sport = sport;
    }
    Object.assign(existingEvent, eventData);
    return this.eventRepository.save(existingEvent);
  }

  // Delete an event by ID
  async delete(id: string): Promise<void> {
    const existingEvent = await this.findOne(id);
    if (!existingEvent) {
      throw new Error(`Event with ID '${id}' not found.`);
    }
    await this.eventRepository.delete({ id });
  }
}
