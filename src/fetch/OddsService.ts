import axios from 'axios';
import { Injectable } from '@nestjs/common';
import { Match } from 'src/entities/paris/v1/Match';
import { Repository } from 'typeorm';
import { Bookmaker } from 'src/entities/paris/v1/Bookmaker';
import { Market } from 'src/entities/paris/v1/Market';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Tournament } from 'src/entities/paris/v1/Tournament';
import * as dotenv from 'dotenv';
import { MatchApiCodeResult } from 'src/entities/paris/v1/MatchApiCodeResult ';
import { SportService } from 'src/modules/sports/sport.service';
import { EventService } from 'src/modules/events/events.service';
import { deprecate } from 'util';
dotenv.config();

@Injectable()
export class OddsService {




   

    
    private readonly apiUrl =
        'https://api.the-odds-api.com/v4/sports/soccer_france_ligue_one/odds';
    private readonly apiKey = ''+ process.env.ODDS_API_KEY;
    private readonly regions = 'eu';

    constructor(
        @InjectRepository(Market)
        private readonly marketRepository: Repository<Market>,
        @InjectRepository(Bookmaker)
        private readonly bookmakerRepository: Repository<Bookmaker>,
        @InjectRepository(Match)
        private readonly matchRepository: Repository<Match>,
        @InjectRepository(Tournament)
        private readonly tournamentRepository: Repository<Tournament>,
    ) { }

    async fetchOddsFromAPI() {
        try {
            const geturl = `${this.apiUrl}?apiKey=${this.apiKey}&regions=${this.regions}`;
            console.log(`go getch ${geturl} is bypassed`);
            //const response = await axios.get(geturl);
            //const oddsData = response.data;
            //await this.importOddsData(oddsData); // Appelle la méthode pour traiter les données
        } catch (error) {
            console.error('### Fatal Error fetching odds from API:', error.message);
            //throw new Error('Failed to fetch odds from API');
        }
    }

    async importOddsData(data: any) {
        try {
          for (const matchData of data) {
            let match = await this.matchRepository.findOne({
              where: { teamA: matchData.home_team, teamB: matchData.away_team },
              relations: ['markets', 'markets.bookmaker'],
            });

            let tournament = await this.tournamentRepository.findOne({ where: {  id:1 } });
            if(!tournament)
                return;

            if (!match) {
              match = new Match();
              match.teamA = matchData.home_team;
              match.teamB = matchData.away_team;
              match.quoteTeamA = 1,0;
              match.quoteTeamB = 1,0;
              match.quoteDraw = 1,0;
              match.tournament = tournament;
              match.dateMatch = new Date(matchData.commence_time);
              match.markets = [];
              match=  await this.matchRepository.save(match);
              console.log('#debug#datalog#'+'mtach inserted with id '+match.id);
            } else {
              match.dateMatch = new Date(matchData.commence_time);
            }
      
            for (const bookmakerData of matchData.bookmakers) {
              let bookmaker = await this.bookmakerRepository.findOne({
                where: { name: bookmakerData.title },
              });
      
              if (!bookmaker) {
                bookmaker = new Bookmaker();
                bookmaker.name = bookmakerData.title;
                await this.bookmakerRepository.save(bookmaker);
      
                // Re-fetch to ensure we have its ID
                bookmaker = await this.bookmakerRepository.findOne({
                  where: { name: bookmakerData.title },
                });
              }
      
              if(!bookmaker)
                continue;

              if(!bookmakerData.markets)
                continue;

              for (const marketData of bookmakerData.markets) {
                let market = match.markets.find(
                  (m) => m.key === marketData.key && m.bookmaker.name === bookmakerData.title,
                );
      
                if (!market) {
                  market = new Market();
                  market.key = marketData.key;
                  market.bookmaker = bookmaker;
                  market.match = match;
                }
      
                if (!marketData.outcomes || marketData.outcomes.length === 0) {
                  console.warn(`Skipping market with no outcomes: ${marketData.key}`);
                  continue;
                }
      
                market.outcomes = marketData.outcomes.map((outcome) => ({
                  name: outcome.name,
                  price: outcome.price,
                }));
      
                console.log('#debug#datalog#'+'Saving market:', market);
      
                // Explicit save or update
                if (market.id) {
                  await this.marketRepository.update(market.id, market);
                } else {
                  await this.marketRepository.save(market);
                }
      
                if (!match.markets.some((m) => m.id === market.id)) {
                  match.markets.push(market);
                }
              }
            }
      
            console.log('#debug#datalog#'+'Saving match:', match);
      
            // Save the match with its markets
            await this.matchRepository.save(match);
          }
      
          console.log('Odds data imported successfully');
        } catch (error) {
          console.error('Error importing odds data:', error.message, error.stack);
          throw new Error('Failed to import odds data');
        }
      }
      
      // go getch https://api.the-odds-api.com/v4/sports/soccer_france_ligue_one/scores?apiKey=d761c392f3a9fa7dcf8dbb5aac0eb6dc&regions=eu&date=date=2024-11-24T00:00:00Z is bypassed
//https://api.the-odds-api.com/v4/sports/soccer_france_ligue_one/scores?apiKey=d761c392f3a9fa7dcf8dbb5aac0eb6dc
//https://api.the-odds-api.com/v4/historical/sports/soccer_france_ligue_one/events?apiKey=d761c392f3a9fa7dcf8dbb5aac0eb6dc
//https://api.the-odds-api.com/v4/historical/sports/soccer_france_ligue_one/events?apiKey=d761c392f3a9fa7dcf8dbb5aac0eb6dc&commenceTimeFrom2024-09-01T00:00:00Z&date=2024-11-24T00:00:00Z
      private readonly apiUrlResults =
      'https://api.the-odds-api.com/v4/sports/soccer_france_ligue_one/scores';

      async fetchResultsFromAPI() {
        try {
            const geturl = `${this.apiUrlResults}?apiKey=${this.apiKey}&regions=${this.regions}`;
            console.log(`go getch ${geturl} is bypassed`);
            //const response = await axios.get(geturl);
            //const oddsData = response.data;

            return null;
            //await this.importOddsData(oddsData); // Appelle la méthode pour traiter les données
        } catch (error) {
            console.error('### Fatal Error fetching odds from API:', error.message);
            //throw new Error('Failed to fetch odds from API');
        }
    }


//@deprecated
async mapJsonToMatchApiCodeResult(json: any): Promise<MatchApiCodeResult> {
  const match = new MatchApiCodeResult();

  match.id = json.id;
  match.sport_key = json.sport_key;
  match.sport_title = json.sport_title;
  match.commence_time = new Date(json.commence_time);
  match.completed = json.completed;
  match.home_team = json.home_team;
  match.away_team = json.away_team;
  match.home_team_score_str = json.scores.find(score => score.name === json.home_team)?.score || null;
  match.away_team_score_str = json.scores.find(score => score.name === json.away_team)?.score || null;
  match.home_team_score = parseInt(json.scores.find(score => score.name === json.home_team)?.score) || 0;
  match.away_team_score = parseInt(json.scores.find(score => score.name === json.away_team)?.score) || 0;
  match.last_update = new Date(json.last_update);

  return match;
}

private readonly sportsUrlResults =
'https://api.the-odds-api.com/v4/sports';


async fetchSportsFromAPI() {
  try {
      const geturl = `${this.sportsUrlResults}?apiKey=${this.apiKey}`;
      console.log(`go fetchSportsFromAPI ${geturl} `);
      const response = await axios.get(geturl);
      const sportsData = response.data;
      //console.log("#data#debug" + response.data);
      return sportsData;

      //return null;
      
  } catch (error) {
      console.error('### Fatal Error fetching sports from API:', error.message);
      //throw new Error('Failed to fetch odds from API');
  }
}


private readonly urlFetchEventsFromAPI =
'https://api.the-odds-api.com/v4/sports';


async fetchEventsFromAPI(eventName: string) {
  try {
      const geturl = `${this.urlFetchEventsFromAPI}/${eventName}/events?apiKey=${this.apiKey}`;
      console.log(`go fetchEventsFromAPI ${geturl}`);
      const response = await axios.get(geturl);
      const eventssData = response.data;
      console.log(eventssData);
      return eventssData;

      //return null;
      
  } catch (error) {
      console.error('### Fatal Error fetching sports from API:', error.message);
      //throw new Error('Failed to fetch odds from API');
  }
}

private readonly urlFetchScoresFromAPI =
'https://api.the-odds-api.com/v4/sports';
//exemple https://api.the-odds-api.com/v4/sports/americanfootball_nfl/scores?apiKey=....
async fetchScoreFromAPI(eventName: string) {
  try {
      const geturl = `${this.urlFetchScoresFromAPI}/${eventName}/scores?apiKey=${this.apiKey}`;
      console.log(`go fetchScoreFromAPI ${geturl}`);
      const response = await axios.get(geturl);
      const scoresData = response.data;
      console.log(response.data);
      return scoresData;

      //return null;
      
  } catch (error) {
      console.error('### Fatal Error fetching sports from API:', error.message);
      //throw new Error('Failed to fetch odds from API');
  }
}

private readonly urlFetchHistorical3DaysScoresFromAPI =
'https://api.the-odds-api.com/v4/sports';
//exemple https://api.the-odds-api.com/v4/sports/americanfootball_nfl/scores?apiKey=....
async fetchHistorical3DaysScoreFromAPI(eventName: string) {
  try {
      const geturl = `${this.urlFetchHistorical3DaysScoresFromAPI}/${eventName}/scores?apiKey=${this.apiKey}&daysFrom=3`;
      console.log(`go etchHistorical3DaysScoreFromAPI ${geturl}`);
      const response = await axios.get(geturl);
      const scoresData = response.data;
      console.log(response.data);
      return scoresData;

      //return null;
      
  } catch (error) {
      console.error('### Fatal Error fetching sports from API:', error.message);
      //throw new Error('Failed to fetch odds from API');
  }
}



}
