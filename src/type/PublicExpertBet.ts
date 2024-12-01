import { Event } from '../entities/paris/v1/Event';

import { User } from '../entities/paris/v1/User';

export class PublicExpertBet {
  id: number;
  predictedScoreA: number;
  predictedScoreB: number;
  isExactScore: boolean;
  pointsEarned: number;
  expertmatch: Event;
  user: User;

}
