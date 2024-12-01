import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { OddsService } from './OddsService';
import { SportService } from 'src/modules/sports/sport.service';
import { EventService } from 'src/modules/events/events.service';
import * as dotenv from 'dotenv';

dotenv.config();
const MODEINJECTIONL = process.env.ENV_INJECTIONMODE_PROD_OR_DEBUG_OR_NO;

@Injectable()
export class DataInitializationService {
  constructor(
    private readonly oddsService: OddsService,
    private readonly sportService: SportService,
    private readonly eventService: EventService,
  ) {}

   nbquery = 0;

   @Cron('0 * * * *') // Runs at the 16th minute of every hour
   @Cron('55 * * * *') // Runs at the 16th minute of every hour
   @Cron('50 * * * *') // Runs at the 16th minute of every hour
   @Cron('45 * * * *') // Runs at the 16th minute of every hour
   @Cron('40 * * * *') // Runs at the 16th minute of every hour
   @Cron('35 * * * *') // Runs at the 16th minute of every hour
   @Cron('30 * * * *') // Runs at the 16th minute of every hour
   @Cron('25 * * * *') // Runs at the 16th minute of every hour
   @Cron('15 * * * *') // Runs at the 16th minute of every hour
   @Cron('5 * * * *') // Runs at the 16th minute of every hour
   async runDataInitializationSpeLigue1(): Promise<void> {
     if(MODEINJECTIONL=="NO" || MODEINJECTIONL=="MINI"){
       
       return;
     }
     //FEATURES-ZZZ0001 : chercher en base si la date du jour et heure de début maxi a heure actuelle momins 2 heures 30 on a un match de ligue 1 programmé ou en cours
     this.runDataInitialization("soccer_france_ligue_one");

    }

   @Cron('22 * * * *') // Runs at the 16th minute of every hour
  async runDataInitialization(optionalLigue:string = ""): Promise<void> {
    if(MODEINJECTIONL=="NO"){
      console.log('### NO Starting data initialization process because INJECTION MODE IS SET TO NO');
      return;
    }
    console.log(`### Starting data initialization process... with mode ${MODEINJECTIONL}`);
    

    try {
      // Fetch sports data
      this.nbquery +=1;
      let sportsData;

      //on fait ça car la méthode est soit cron une fois par heure : dans ce cas on voudra fetch tout les sports 70 requetes : soit on a delenche par un cron toutes les 5 minutes car un match de ligue 1 est en cours et dans ce cas comme on va fetch toutes les 5 minutes on prefere ne faire que la ligue 1 pour ne pas exploser le consommés de token sur l'api payante
      if(optionalLigue=="")
        sportsData = await this.oddsService.fetchSportsFromAPI();
      else
        sportsData = "[    {        \"key\": \"soccer_france_ligue_one\" }]";

      if (sportsData || optionalLigue!="") {
        
        if(optionalLigue=="")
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
