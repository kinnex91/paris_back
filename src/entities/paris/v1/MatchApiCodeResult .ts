import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('match_api_code_result')
export class MatchApiCodeResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true, default: null })
  sport_key: string;

  @Column({ nullable: true, default: null })
  sport_title: string;

  @Column({ nullable: true, default: null })
  commence_time: Date;

  @Column({ nullable: true, default: null })
  completed: boolean;

  @Column({ nullable: true, default: null })
  home_team: string;

  @Column({ nullable: true, default: null })
  away_team: string;

  @Column({ nullable: true, default: 0 })
  home_team_score: number;

  @Column({ nullable: true, default: 0 })
  away_team_score: number;

  @Column({ nullable: true, default: null })
  home_team_score_str: string;

  @Column({ nullable: true, default: null })
  away_team_score_str: string;

  @Column({ nullable: true, default: null })
  last_update: Date;
}
