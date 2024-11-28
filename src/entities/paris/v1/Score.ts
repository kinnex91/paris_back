import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Event } from './Event';

@Entity()
export class Score {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('int')
  score: number;

  @ManyToOne(() => Event, (event) => event.scores, { onDelete: 'CASCADE' })
  event: Event;
}
