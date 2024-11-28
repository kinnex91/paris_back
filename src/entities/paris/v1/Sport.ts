import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { Event } from './Event';

@Entity('sports')
export class Sport {
  @PrimaryColumn()
  key: string;

  @Column()
  group: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  active: boolean;

  @Column({ name: 'has_outrights' })
  hasOutrights: boolean;

  @OneToMany(() => Event, (event) => event.sport)
  events: Event[];
}
