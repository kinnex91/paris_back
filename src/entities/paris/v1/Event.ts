import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    OneToMany,
  } from 'typeorm';
  import { Sport } from './Sport';
import { Score } from './Score';
  
  @Entity('events')
  export class Event {
    @PrimaryGeneratedColumn('uuid')
    id: string; // Matches the UUID format from the JSON
  
    @Column({ name: 'sport_key' })
    sportKey: string; // Foreign key field
  


  
    @Column({ name: 'sport_title', nullable: true , default: null })
    sportTitle: string;
  
    @Column({ type: 'timestamp', name: 'commence_time', nullable: true , default: null })
    commenceTime: Date;
  
    @Column({ name: 'home_team', nullable: true , default: null })
    homeTeam: string;
  
    @Column({ name: 'away_team', nullable: true , default: null })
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
  }
  