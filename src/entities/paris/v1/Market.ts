import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Bookmaker } from './Bookmaker';
import { Match } from './Match';

@Entity()
export class Market {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  key: string; // Par exemple, 'h2h' pour les paris 1x2

  @Column({ type: 'json', nullable: true }) // Utilisez "json" pour MySQL
  outcomes: any[]; // JSON contenant les résultats (par exemple, cotes pour chaque équipe)

  @ManyToOne(() => Bookmaker, (bookmaker) => bookmaker.markets)
  bookmaker: Bookmaker;

  @ManyToOne(() => Match, (match) => match.markets)
  match: Match;
}
