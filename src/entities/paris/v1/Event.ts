import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Sport } from './Sport';
import { Score } from './Score';

import { ExpertBet } from './ExpertBet';
import { Tournament } from './Tournament';
import { Expose } from 'class-transformer';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Matches the UUID format from the JSON

  @Column({ name: 'sport_key' })
  sportKey: string; // Foreign key field




  @Column({ name: 'sport_title', nullable: true, default: null })
  sportTitle: string;

  @Column({ type: 'timestamp', name: 'commence_time', nullable: true, default: null })
  commenceTime: Date;

  @Column({ name: 'home_team', nullable: true, default: null })
  homeTeam: string;

  @Column({ name: 'away_team', nullable: true, default: null })
  awayTeam: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastUpdate?: Date | null; // Allow 'null' as a valid value

  @ManyToOne(() => Sport, (sport) => sport.events, {
    onDelete: 'CASCADE',
    eager: true, // Automatically fetch the related Sport entity
  })
  @JoinColumn({ name: 'sport_key', referencedColumnName: 'key' }) // Link Event.sportKey to Sport.key
  sport: Sport;

  @OneToMany(() => Score, (score) => score.event, { cascade: true })
  scores: Score[];


  @ManyToOne(() => Tournament, (tournament) => tournament.matchs)
  tournament: Tournament;

  @OneToMany(() => ExpertBet, (bet) => bet.expertmatch)
  bets: ExpertBet[];
s
  /* l'ancienne entité match actuellement mapée sur le front expert dashboard enfin le user dashboard deplace renomme en expert dashboard ^^ 


  id int AI PK 
teamA varchar(255) 
teamB varchar(255) 
finalScoreA int 
finalScoreB int 
dateMatch timestamp 
tournamentId int 
quoteTeamA decimal(10,2) 
quoteTeamB decimal(10,2) 
quoteDraw decimal(10,2)

*/

  public get uuidEvent(): string{
    return this.id;
  }
  private _teamA: string;

  @Expose() 
  public get teamA(): string {
    return this.homeTeam;
  }
  public set teamA(value: string) {
    this._teamA = value;
  }
  private _teamB: string;

  @Expose() 
  public get teamB(): string {
    return this.awayTeam;
  }
  public set teamB(value: string) {
    this._teamB = value;
  }
  private _finalScoreA: number;
  public get finalScoreA(): number {
    return this._finalScoreA;
  }
  public set finalScoreA(value: number) {
    this._finalScoreA = value;
  }
  private _finalScoreB: number;
  public get finalScoreB(): number {
    return this._finalScoreB;
  }
  public set finalScoreB(value: number) {
    this._finalScoreB = value;
  }
  private _dateMatch: Date;
  
  @Expose() 
  public get dateMatch(): Date {
    return this.commenceTime
  }
  public set dateMatch(value: Date) {
    this._dateMatch = value;
  }
  private _tournamentId: number;
  public get tournamentId(): number {
    return this._tournamentId;
  }
  public set tournamentId(value: number) {
    this._tournamentId = value;
  }
  private _quoteTeamA: number;
  public get quoteTeamA(): number {
    return this._quoteTeamA;
  }
  public set quoteTeamA(value: number) {
    this._quoteTeamA = value;
  }
  private _quoteTeamB: number;
  public get quoteTeamB(): number {
    return this._quoteTeamB;
  }
  public set quoteTeamB(value: number) {
    this._quoteTeamB = value;
  }
  private _quoteDraw: number;
  public get quoteDraw(): number {
    return this._quoteDraw;
  }
  public set quoteDraw(value: number) {
    this._quoteDraw = value;
  }


}
