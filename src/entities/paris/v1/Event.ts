import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
  } from 'typeorm';
  import { Sport } from './Sport';
  
  @Entity('events')
  export class Event {
    @PrimaryGeneratedColumn('uuid')
    id: string; // Matches the UUID format from the JSON
  
    @Column({ name: 'sport_key' })
    sportKey: string; // Foreign key field
  
    @ManyToOne(() => Sport, (sport) => sport.events, {
      onDelete: 'CASCADE', // Optional: defines what happens if a Sport is deleted
      eager: true, // Automatically fetch the related Sport entity
    })
    @JoinColumn({ name: 'sport_key', referencedColumnName: 'key' })
    sport: Sport; // Relation to the Sport entity
  
    @Column({ name: 'sport_title' })
    sportTitle: string;
  
    @Column({ type: 'timestamp', name: 'commence_time' })
    commenceTime: Date;
  
    @Column({ name: 'home_team' })
    homeTeam: string;
  
    @Column({ name: 'away_team' })
    awayTeam: string;
  }
  