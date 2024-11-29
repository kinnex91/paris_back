import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { OddsService } from './OddsService';
import { SportService } from 'src/modules/sports/sport.service';
import { EventService } from 'src/modules/events/events.service';


@Injectable()
export class DataInitializationService {
  constructor(
    private readonly oddsService: OddsService,
    private readonly sportService: SportService,
    private readonly eventService: EventService,
  ) {}

   nbquery = 0;

   @Cron('22 * * * *') // Runs at the 16th minute of every hour
  async runDataInitialization(): Promise<void> {
    console.log('### Starting data initialization process...');
    

    try {
      // Fetch sports data
      this.nbquery +=1;
      let sportsData = await this.oddsService.fetchSportsFromAPI();
      if (sportsData) {
        await this.sportService.importSportsData(sportsData);

        // For each sport, fetch events data
        for (const sport of sportsData) {
          try {
            console.log('#debug#datalog#'+`Processing sport: ${sport.key}`);
            const existingSport = await this.sportService.findOne(sport.key);
            if (existingSport) {
              // Fetch events data
              this.nbquery +=1;
              const eventsData = await this.oddsService.fetchEventsFromAPI(existingSport.key);
              if (eventsData) {
                await this.eventService.importEventsData(eventsData);

                // Fetch scores data
                console.log('#debug#datalog#'+`Fetching scores for sport: ${existingSport.key}`);
                this.nbquery +=1;
                const scoreData = await this.oddsService.fetchScoreFromAPI(existingSport.key);
                if (scoreData) {
                  await this.eventService.updateScores(scoreData);
                } else {
                  console.error(`Failed to fetch score data for sport: ${existingSport.key}`);
                }
              } else {
                console.error(`Failed to fetch events data for sport: ${existingSport.key}`);
              }
            }
          } catch (error) {
            console.error(`Error processing sport: ${sport.key}`, error.message);
          }
        }
      } else {
        console.error('Failed to fetch sports data');
      }
    } catch (error) {
      console.error('Error during data initialization:', error.message);
    }finally{
        console.log('#ingo#data"'+"Total query API odd is " +this.nbquery);
    }
    console.log('Data initialization process complete.');
  }
}
