
import { LoggerUtils } from 'src/utils/LoggerUtils';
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
    private readonly logger: LoggerUtils, // Injection gérée par NestJS
  ) { }

  nbquery = 0;




  @Cron('59 * * * *') // Runs at the 16th minute of every hour
  async cron59RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }

  @Cron('55 * * * *') // Runs at the 16th minute of every hour
  async cron55RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('50 * * * *') // Runs at the 16th minute of every hour
  async cron250RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('45 * * * *') // Runs at the 16th minute of every hour
  async cron45RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('40 * * * *') // Runs at the 16th minute of every hour
  async cron40RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('35 * * * *') // Runs at the 16th minute of every hour
  async cron35RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('30 * * * *') // Runs at the 16th minute of every hour
  async cron30RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }

  @Cron('25 * * * *') // Runs at the 16th minute of every hour
  async cron25RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('20 * * * *') // Runs at the 16th minute of every hour
  async cron20RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('15 * * * *') // Runs at the 16th minute of every hour
  async cron15RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('10 * * * *') // Runs at the 16th minute of every hour
  async cron10RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }
  @Cron('5 * * * *') // Runs at the 16th minute of every hour
  async cron5RunDataInitializationSpeLigue1(): Promise<void> {
    return this.runDataInitializationSpeLigue1();
  }


  async runDataInitializationSpeLigue1(): Promise<void> {
    if (MODEINJECTIONL == "NO" || MODEINJECTIONL == "MINI") {

      return;
    }



    const sportTitle = 'Ligue 1 - France';

    const count = await this.eventService.countRecentEventsForToday(sportTitle);
    this.logger.logFinnest(this, `Nombre d'événements récents pour aujourd'hui de ${sportTitle} : ${count}`);

    if (count == 0)
      return;

    //FEATURES-ZZZ0001 : chercher en base si la date du jour et heure de début maxi a heure actuelle momins 2 heures 30 on a un match de ligue 1 programmé ou en cours
    this.runDataInitialization(true, "soccer_france_ligue_one");

  }


  @Cron('10  * * * *') // Runs at the 16th minute of every hour
  async runDataInitializationAll10(): Promise<void> {
    return this.runDataInitialization(false);
  }

  @Cron('30 * * * *') // Runs at the 16th minute of every hour
  async runDataInitializationAll30(): Promise<void> {
    return this.runDataInitialization(false);
  }

  @Cron('50 * * * *') // Runs at the 16th minute of every hour
  async runDataInitializationAll50(): Promise<void> {
    return this.runDataInitialization(false);
  }

  //on garde ça ici, pour la requete horaire on le refresh une fois par jour
  private sportsData;
  private lastFetchDate: string | null = null; // Stocke la dernière date au format "yyyy-MM-dd"

  async runDataInitialization(notFetchAllsport: boolean, optionalLigue?: string): Promise<void> {
    if (MODEINJECTIONL == "NO") {
      this.logger.logFinnest(this, '### NO Starting data initialization process because INJECTION MODE IS SET TO NO');
      return;
    }
    this.logger.logFinnest(this, `### Starting data initialization process... with mode ${MODEINJECTIONL}`);


    try {
      // Fetch sports data
      let sportsDataLocal = this.sportsData;


      //on fait ça car la méthode est soit cron une fois par heure : dans ce cas on voudra fetch tout les sports 70 requetes : soit on a delenche par un cron toutes les 5 minutes car un match de ligue 1 est en cours et dans ce cas comme on va fetch toutes les 5 minutes on prefere ne faire que la ligue 1 pour ne pas exploser le consommés de token sur l'api payante
      if (notFetchAllsport) {
        this.logger.logFinnest(this, `  +${optionalLigue}`);
        sportsDataLocal = JSON.parse(`[    {        "key": "${optionalLigue}" }]`);
      }
      else {
        // Vérifie si c'est la première exécution de la journée
        const currentDate = new Date().toISOString().split('T')[0]; // Format "yyyy-MM-dd"
        if (this.lastFetchDate !== currentDate) {
          // Nouvelle journée, on met à jour la date et on fetch tous les sports
          this.logger.logFinnest(this, `Fetching all sports for the new day +${optionalLigue}`);
          this.lastFetchDate = currentDate;//comme ça on le fait qu'une fois par jour mais l'interet c'est qu'on fera tout le reste dans cette méthode pour les events et les scores
          this.nbquery += 1;
          this.sportsData = await this.oddsService.fetchSportsFromAPI();
          sportsDataLocal = this.sportsData;
        
        } else {
          // Journée actuelle déjà traitée
          this.logger.logDebug( `Skipping fetch for today (${this.lastFetchDate}). Using cached sports data.`);
        }
      }






      if (!notFetchAllsport) {
        //c'est la requete horaire, il y a peux-etre d'autres sports
        //It's hour query wich we want to ru each hour, maybe new sport or ligue be added ? Or for the first database init we needit.
        await this.sportService.importSportsData(sportsDataLocal);
      }



      this.logger.logFinnestData(this, "#### sport data is +" + sportsDataLocal);
      // For each sport, fetch events data
      for (const sport of sportsDataLocal) {
        try {
          this.logger.logFinnest(this, '#debug#datalog#' + `Processing sport: ${sport.key}`);
          const existingSport = await this.sportService.findOne(sport.key);
          if (existingSport) {
            // Fetch events data
            this.nbquery += 1;
            const eventsData = await this.oddsService.fetchEventsFromAPI(existingSport.key);
            if (eventsData) {
              await this.eventService.importEventsData(eventsData);

              //bah si les matchs de cette ligue n'ont pas encore débuté car c'est pas l'heure pas la peine d'aller fecth les Scores : pas de match débuté ! donc score à null par contre il serait interessant de refresh les Odds et au contraire une fois le match dédbuté, on fetch la realTimeOdds et on fiche la initialOddsBeforeMatchBegan
              if (!this.isAnyMatchHasBegan(existingSport.key, eventsData))
                continue;

              // Fetch scores data
              this.logger.logFinnest(this, '#debug#datalog#' + `Fetching scores for sport: ${existingSport.key}`);
              this.nbquery += 1;
              const scoreData = await this.oddsService.fetchScoreFromAPI(existingSport.key);
              if (scoreData) {
                await this.eventService.updateScores(scoreData);
              } else {
                this.logger.logErreur(`Failed to fetch score data for sport: ${existingSport.key}`);
              }
            } else {
              this.logger.logErreur(`Failed to fetch events data for sport: ${existingSport.key}`);
            }
          }
        } catch (error) {
          this.logger.logCritical(`Error processing sport: ${sport.key}` + error.message);
        }
      }

    } catch (error) {
      this.logger.logCritical('Error during data initialization:' + error.message);
    } finally {
      this.logger.logFinnest(this, 'this,#ingo#data"' + "Total query API odd is " + this.nbquery);
    }
    this.logger.logFinnest(this, 'Data initialization process complete.');
  }

  @Cron('34 6 * * 3') // Runs at each Wednsday the 6H34 minute of eery day not h35 cause 35 is for Ligue 1 Ubert Eats that rise each five minutes
  async runDataDaysInitializationWedsnday6h34(): Promise<void> {
    this.logger.logFinnest(this, "");
    return this.runDataDaysInitialization();

  }

  @Cron('34 10 * * 6') // Runs at each Saturday the 10H34 minute of eery day not h35 cause 35 is for Ligue 1 Ubert Eats that rise each five minutes
  async runDataDaysInitializationSaturday10h34(): Promise<void> {
    this.logger.logFinnest(this, "");
    return this.runDataDaysInitialization();

  }

  @Cron('34 15 * * 0') // Runs at each Saturday the 10H34 minute of eery day not h35 cause 35 is for Ligue 1 Ubert Eats that rise each five minutes
  async runDataDaysInitializationSunday150h34(): Promise<void> {
    this.logger.logFinnest(this, "");
    return this.runDataDaysInitialization();

  }

  async runDataDaysInitialization(): Promise<void> {
    if (MODEINJECTIONL == "NO") {
      this.logger.logFinnest(this, '### NO Starting data initialization process because INJECTION MODE IS SET TO NO');
      return;
    }
    this.logger.logFinnest(this, `### Starting data initialization process... with mode ${MODEINJECTIONL}`);


    try {
      // Fetch sports data
      let sportsDataLocal = await this.oddsService.fetchSportsFromAPI();






      this.logger.logFinnestData(this, "#### sport data is +" + sportsDataLocal);
      // For each sport, fetch events data
      for (const sport of sportsDataLocal) {
        try {
          this.logger.logFinnest(this, '#debug#datalog#' + `Processing sport: ${sport.key}`);
          const existingSport = await this.sportService.findOne(sport.key);
          if (existingSport) {
            // Fetch events data
            this.nbquery += 1;
            const eventsData = await this.oddsService.fetchEventsFromAPI(existingSport.key);
            if (eventsData) {
              await this.eventService.importEventsData(eventsData);

          

              // Fetch scores data
              this.logger.logFinnest(this, '#debug#datalog#' + `Fetching scores for sport: ${existingSport.key}`);
              this.nbquery += 1;
              const scoreData = await this.oddsService.fetchHistorical3DaysScoreFromAPI(existingSport.key);
              if (scoreData) {
                await this.eventService.updateScores(scoreData);
              } else {
                this.logger.logErreur(`Failed to fetch score data for sport: ${existingSport.key}`);
              }
            } else {
              this.logger.logErreur(`Failed to fetch events data for sport: ${existingSport.key}`);
            }
          }
        } catch (error) {
          this.logger.logCritical(`Error processing sport: ${sport.key}` + error.message);
        }
      }

    } catch (error) {
      this.logger.logCritical('Error during data initialization:' + error.message);
    } finally {
      this.logger.logFinnest(this, 'this,#ingo#data"' + "Total query API odd is " + this.nbquery);
    }
    this.logger.logFinnest(this, 'Data initialization process complete.');
  }

  isAnyMatchHasBegan(eventFetched: string, matches: any[]): boolean {
    const now = new Date();
    const nowTimestamp = now.getTime();

    // Convertir les dates de commence_time en timestamps
    const timestamps = matches.map(match => new Date(match.commence_time).getTime());

    // Trouver les dates min et max
    const minDate = new Date(Math.min(...timestamps));
    const maxDate = new Date(Math.max(...timestamps));

    // Logger les informations
    this.logger.logInfo(`eventFetched API is ${eventFetched}`);
    this.logger.logInfo(`Current Date: ${now.toISOString()}`);
    this.logger.logInfo(`Earliest Match Date (Min): ${minDate.toISOString()}`);
    this.logger.logInfo(`Latest Match Date (Max): ${maxDate.toISOString()}`);

    // Vérifier si une date est plus ancienne que maintenant
    const isAnyMatchHasBegan = timestamps.some(timestamp => timestamp < nowTimestamp);
    this.logger.logInfo(`isAnyMatchInPast result is : ${isAnyMatchHasBegan}`);

    return isAnyMatchHasBegan;
  }
}
