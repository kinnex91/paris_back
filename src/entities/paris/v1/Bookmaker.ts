import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Market } from './Market';

@Entity()
export class Bookmaker {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true, default: null })
  url: string; // Lien vers le bookmaker s'il est fourni

  @OneToMany(() => Market, (market) => market.bookmaker)
  markets: Market[];
}
