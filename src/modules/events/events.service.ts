import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../entities/paris/v1/Event';
import { Sport } from '../../entities/paris/v1/Sport';
import { Score } from 'src/entities/paris/v1/Score';

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(Sport)
    private readonly sportRepository: Repository<Sport>,
    @InjectRepository(Score)
    private readonly scoreRepository: Repository<Score>,
    
  ) {}

  async countRecentEventsForToday(sportTitle: string): Promise<number> {
    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const count = await this.eventRepository
      .createQueryBuilder('event')
      .where('event.sportTitle = :sportTitle', { sportTitle })
      .andWhere('DATE(event.commenceTime) = :today', {
        today: now.toISOString().slice(0, 10), // YYYY-MM-DD format
      })
      .andWhere('event.commenceTime > :twoHoursAgo', { twoHoursAgo })
      .getCount();

    return count;
  }
  
  async importEventsData(eventsData: any[]): Promise<void> {
    try {
      for (const eventData of eventsData) {
        // Check if the event exists
        let event = await this.eventRepository.findOne({
          where: { id: eventData.id },
          relations: ['scores'],
        });
  
        const sport = eventData.sport_key
          ? await this.sportRepository.findOne({ where: { key: eventData.sport_key } })
          : null;
  
        if (!event) {
          // Create a new event if it doesn't exist
          event = new Event();
          Object.assign(event, {
            id: eventData.id,
            sportKey: eventData.sport_key,
            sportTitle: eventData.sport_title,
            commenceTime: new Date(eventData.commence_time),
            homeTeam: eventData.home_team,
            awayTeam: eventData.away_team,
            completed: eventData.completed || false,
            lastUpdate: eventData.last_update ? new Date(eventData.last_update) : null,
            sport,
          });
        } else {
          // Update existing event data
          Object.assign(event, {
            sportTitle: eventData.sport_title,
            commenceTime: new Date(eventData.commence_time),
            homeTeam: eventData.home_team,
            awayTeam: eventData.away_team,
            completed: eventData.completed || false,
            lastUpdate: eventData.last_update ? new Date(eventData.last_update) : null,
            sport,
          });
        }
  
        // Handle scores
        if (eventData.scores && Array.isArray(eventData.scores)) {
          const scores = eventData.scores.map((scoreData) => {
            const existingScore = event.scores?.find((s) => s.name === scoreData.name);
            if (existingScore) {
              // Update the existing score
              existingScore.score = parseInt(scoreData.score, 10);
              return existingScore;
            }
  
            // Create a new score if it doesn't exist
            return this.scoreRepository.create({
              name: scoreData.name,
              score: parseInt(scoreData.score, 10),
              event,
            });
          });
  
          // Assign updated scores back to the event
          event.scores = scores;
        }
  
        // Save the updated event and scores
        await this.eventRepository.save(event);
      }
  
      console.log('Events data imported successfully');
    } catch (error) {
      console.error('Error importing events data:', error.message);
      throw new Error('Failed to import events data');
    }
  }
  
  
  async findAllWithScores(): Promise<Event[]> {
    return this.eventRepository.find({
      relations: ['scores', 'sport'], // Include scores and sport for each event
      order: { lastUpdate: 'DESC' }, // Sort by lastUpdate
    });
  }

  async findAll(): Promise<Event[]> {
    const events = await this.eventRepository.find({
      relations: ['sport','scores'], // Fetch sport relation
    });
  
    if (events.length === 0) {
      console.warn('No events found in the database.');
    } else {
      //console.log('###fine#Events fetched successfully');
      
    }
  
    return events;
  }

  async findOne(id: string, relations: string[] = []): Promise<Event | null> {
    return this.eventRepository.findOne({
      where: { id },
      relations,
    });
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


  async updateScores(scoreData: any[]): Promise<void> {
    try {
      console.log('go updateScores');
      //console.log("#data#debug" +'Received scoreData:', scoreData);
  
      if (!Array.isArray(scoreData)) {
        throw new Error('Invalid scoreData: Expected an array of event objects.');
      }
  
      for (const eventData of scoreData) {
        if (!eventData.id) {
          console.error('Invalid eventData: Missing id property.', eventData);
          throw new Error('Invalid eventData: Missing id property.');
        }
  
        //console.log("#data#debug" +'Processing update for event ID:', eventData.id);
  
        const { id, completed, scores, last_update } = eventData;
  
        // Find the event by ID
        const event = await this.eventRepository.findOne({
          where: { id },
          relations: ['scores'], // Include existing scores for comparison or update
        });
  
        if (!event) {
          console.error(`Event with ID '${id}' not found.`);
          continue; // Skip this event if it doesn't exist
        }
  
        // Update the event properties
        event.completed = completed || false;
        event.lastUpdate = last_update ? new Date(last_update) : null;
  
        // Initialize scores array if it does not exist
        if (!event.scores) {
          event.scores = [];
        }
  
        // Update or add scores
        if (scores && Array.isArray(scores)) {
          const updatedScores = scores.map((scoreData) => {
            const existingScore = event.scores.find((s) => s.name === scoreData.name);
  
            if (existingScore) {
              // Update the existing score
              existingScore.score = parseInt(scoreData.score, 10);
              return existingScore;
            }
  
            // Create and return a new score if it doesn't exist
            return this.scoreRepository.create({
              name: scoreData.name,
              score: parseInt(scoreData.score, 10),
              event,
            });
          });
  
          // Assign updated scores back to the event
          event.scores = updatedScores;
        }
  
        // Save the updated event and scores
        await this.eventRepository.save(event);
  
        console.log("#data#debug" +`Scores updated successfully for event ID: ${id}`);
      }
    } catch (error) {
      console.error('Error updating scores:', error.message);
      throw new Error('Failed to update scores.');
    }
  }
  
  
}
