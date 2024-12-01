import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, BeforeUpdate } from 'typeorm';
import { User } from './User';
import { Event } from './Event';


@Entity()
export class ExpertBet {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  predictedScoreA: number;

  @Column({ default: 0 })
  predictedScoreB: number;

  @Column({ default: false })
  isExactScore: boolean;

  @Column({ default: 0 })
  pointsEarned: number;

  @ManyToOne(() => User, (user) => user.bets)
  user: User;

  @ManyToOne(() => Event, (expertmatch) => expertmatch.bets)
  expertmatch: Event;

  @Column({ default: false })
  hasBeenPatched: boolean;

  @BeforeUpdate()
  updateHasBeenPatched() {
    if (this.id) {
      this.hasBeenPatched = true;
    } else {
      this.hasBeenPatched = false;
    }
  }
}
