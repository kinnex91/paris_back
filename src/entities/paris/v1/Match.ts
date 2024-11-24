import { Entity, BeforeInsert,PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, Timestamp, Double} from 'typeorm';
import { ChampionshipDay } from './ChampionshipDay';
import { Bet } from './Bet';
import { Tournament } from './Tournament';
import { Market } from './Market';


@Entity()
export class Match {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  teamA: string;

  @Column()
  teamB: string;

  @Column({ nullable: true, default: null })
  finalScoreA: number;

  @Column({ nullable: true, default: null })
  finalScoreB: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.50 })
  quoteTeamA: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 , default: 3.33 })
  quoteTeamB: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 , default: 5 })
  quoteDraw: number;

  @Column({ type: 'timestamp' })
  dateMatch: Date;
  @OneToMany(() => Bet, (bet) => bet.match)
  bets: Bet[];


  @ManyToOne(() => Tournament, (tournament) => tournament.matchs)
  tournament: Tournament;

  @OneToMany(() => Market, (market) => market.match)
  markets: Market[];

  @BeforeInsert()
  async setDefaultTournament() {
    if (!this.tournament) {
      this.tournament = new Tournament();
      this.tournament.id = 1; // Set default tournament with id = 1
    }
  }
}
