import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';


@Entity()
export class SportsCovered {
    
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sportCategorie: string;

  @Column()
  title: string;

  @Column()
  sport_key: string;

  @Column()
  isCovered: boolean;
}
