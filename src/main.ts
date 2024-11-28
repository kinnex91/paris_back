import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { OddsService } from './fetch/OddsService';
import { SportService } from './modules/sports/sport.service';
import { EventService } from './modules/events/events.service';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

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
    const sportsData = await oddsService.fetchSportsFromAPI();
    if (sportsData) {
      await sportService.importSportsData(sportsData);

      // For each sport, fetch events data
      for (const sport of sportsData) {
        const existingSport = await sportService.findOne(sport.key); // Use service, not repository directly
        if (existingSport) {
          const eventsData = await oddsService.fetchEventsFromAPI(existingSport.key);
          if (eventsData) {
            await eventService.importEventsData(eventsData);
          
          } else {
            console.error(`Failed to fetch events data for sport: ${existingSport.key}`);
          }
        }
        break;
      }
    } else {
      console.error('Failed to fetch sports data');
    }
  } catch (error) {
    console.error('Error during data initialization:', error.message);
  }


  await app.listen(15004);
}

bootstrap();
