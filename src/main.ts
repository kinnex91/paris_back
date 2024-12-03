import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { OddsService } from './fetch/OddsService';
import { SportService } from './modules/sports/sport.service';
import { EventService } from './modules/events/events.service';
import { Logger } from '@nestjs/common';


async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'], // Configure les niveaux de log
  });
  
  const logger = new Logger('Bootstrap');
  logger.log('Application is starting...');

  app.enableCors({
    origin: [
      'http://localhost:15002',
      'http://localhost:15003',
      'http://localhost:15004',
      'http://localhost:3007',
      'http://localhost:5173',
      'https://betforfun.devforever.ovh',
      'https://server.pronostics.devforever.ovh',
      'https://backend-pronostics.devforever.ovh',
      'https://lighthearted-entremet-760983.netlify.app',
      'https://www.betforfun.devforever.ovh',
      'https://www.concours-pronostics.devforever.ovh',
      'https://concours-pronostics.devforever.ovh',
      'https://www.sportcompetition.fr',
      'https://sportcompetition.fr',
      'https://www.sportcompetition-free.com',
      'https://sportcompetition-free.com',
    ],

    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Access-Control-Allow-Origin'],
    credentials: true,
  });

  app.use('/api', (req, res, next) => {
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
    next();
  });

  // Fetch and import data
  const oddsService = app.get(OddsService);
  const sportService = app.get(SportService);
  const eventService = app.get(EventService);

  try {
    // Fetch sports data
    let sportsData = await oddsService.fetchSportsFromAPI();
    if (sportsData) {
      await sportService.importSportsData(sportsData);
  
      // For each sport, fetch events data
      for (const sport of sportsData) {
        try {
          
          if(sport.key!= 'soccer_korea_kleague1')
            continue;

          //if(sport.key== 'soccer_korea_kleague1')
            //console.log('carefull debug break is false mode prod on');//;continue;

          const existingSport = await sportService.findOne(sport.key); // Use service, not repository directly
          if (existingSport) {
            const eventsData = await oddsService.fetchEventsFromAPI(existingSport.key);
            if (eventsData) {
              await eventService.importEventsData(eventsData);

              console.log('get score for ' + existingSport.key);
              const scoreData = await oddsService.fetchScoreFromAPI(existingSport.key);
              console.log('logging score data jus fetched')
              //console.log('#debug#datalog#'+scoreData);
              if (scoreData) {
                await eventService.updateScores(scoreData);

              } else {
                console.error(`Failed to fetch score data for sport: ${existingSport.key}`);
              }

            } else {
              console.error(`Failed to fetch events data for sport: ${existingSport.key}`);
            }
          }
          //IN DEV do break;
          //break;
        } catch (error) {
          console.error('### Critical Error during data initialization:', error.message);
          //console.log('#debug#datalog#'+sport)
        }
      }
    } else {
      console.error('Failed to fetch sports data');
    }
  } catch (error) {
    console.error('Error during data initialization:', error.message);
  }


  await app.listen(15004);
  logger.log('Application has started successfully');
}


process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});


bootstrap();
