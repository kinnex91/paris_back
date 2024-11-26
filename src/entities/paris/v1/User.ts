// src/entities/paris/v1/User.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, BeforeInsert } from 'typeorm';
import { Bet } from './Bet';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: true , default:null })
  username: string;

  @Column()
  password: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true, default:0  })
  isEmailVerified: boolean;

  @Column({ default: false })
  isValidated: boolean;

  @Column({ default: false })
  isAdmin: boolean;

  @Column({ default: 0 })
  totalPoints: number;

  @Column({ nullable: true, default:0  })
  emailVerificationToken: string;
  
  @Column({ nullable: true, default:'4566s54df65sdf654fsd46ds456f46s5dfsd456'  })
  forgotPasswordVerificationToken: string;

  @Column({ nullable: false, default:0  })
  forgotPasswordTokenGenerationCount: number;

  @OneToMany(() => Bet, (bet) => bet.user)
  bets: Bet[];

  // Cette colonne servira pour la sécurité, si trop d'inscription sont faite sur un temps court exemple 3 de suite en moins de 10 secondes, on bloquera la fonction d'envoie de mail pendant 2 heures dans le service
  @Column({ type: 'bigint', nullable: false })
  inscriptionDateTimeInLong: number;

  @BeforeInsert()
  setInscriptionDateTimeInLong() {
    this.inscriptionDateTimeInLong = (Date.now() / 1000); // La date d'inscription en secondes.
  }

    // New column for tracking the last login date
    @Column({ type: 'timestamp', nullable: true })
    lastLoginDate: Date | null;
}
