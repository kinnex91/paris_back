import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Sport {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    key: string;

    @Column()
    group: string;

    @Column()
    title: string;

    @Column()
    description: string;

    @Column()
    active: boolean;

    @Column()
    hasOutrights: boolean;
}
