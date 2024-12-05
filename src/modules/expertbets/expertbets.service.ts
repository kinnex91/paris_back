import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PublicExpertBet} from '../../type/PublicExpertBet';
import { ExpertBet} from '../../entities/paris/v1/ExpertBet';
import { Event } from '../../entities/paris/v1/Event';
import { AuthService } from '../../auth/auth.service';
import { LoggerUtils } from 'src/utils/LoggerUtils';
import { Request } from 'express'; // Import the Request type for better typing

@Injectable()
export class ExpertBetsService {
  constructor(
    @InjectRepository(ExpertBet)
    private readonly betRepository: Repository<ExpertBet>,
    private readonly authService: AuthService,
    private readonly logger: LoggerUtils, // Injection gérée par NestJS
  ) {}

  // Helper Method: Validate Token
  private async validateToken(authorizationHeader: string) {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Session expired or invalid token');
    }
    const token = authorizationHeader.split(' ')[1];
    return this.authService.validateToken(token);
  }

  // Helper Method: Validate User Ownership of a Bet
  private async validateBetOwnership(betId: number, userId: number, clientIp: string): Promise<PublicExpertBet> {
    const bet = await this.betRepository.findOne({
      where: { id: betId },
      relations: ['user'], // Include user to check ownership
    });

    if (!bet) {

      this.logger.logFinnest(this,`## Debug : UserId ${userId} acces a bet for him that is not found`)
      this.logger.logHackedDebug(`${userId} userId ${clientIp} acces a bet for him that is not found`,clientIp);


      
      throw new NotFoundException('Bet not found');
    }

    if (bet.user.id !== userId) {
      this.logger.logFinnest(this,`## Debug : UserId ${userId} acces a bet for him that is not his bet`)
      this.logger.logHackedDebug(`${userId} userId ${clientIp} acces a bet for him that is not his bet`,clientIp);

      throw new ForbiddenException('You do not have permission to access this bet');
    }

    return bet;
  }

  // Create a new bet
  async create(data: Partial<ExpertBet>, authorizationHeader: string,clientIP: string ) {
    try {
      const user = await this.validateToken(authorizationHeader);
      const email = user.email;

      if (!data.expertmatch || !data.expertmatch.uuidEvent) {
        throw new NotFoundException('expertmatch information is missing or invalid');
      }

      const expertmatch = await this.betRepository.manager.findOne(Event, {
        where: { id: data.expertmatch.uuidEvent },
      });

      if (!expertmatch) {
        throw new NotFoundException('expertmatch not found');
      }

      

      if (new Date(expertmatch.dateMatch) < new Date()) {
        this.logger.logFinnest(this,`## Debug : User ${email} tried to modify a POST request to place a bet in expertmode while the match has ever begin`)
        this.logger.logHackedDebug( `${email} with ${clientIP} try a POST request hack to place a Bet,`,clientIP);
        throw new ForbiddenException('Cannot create a bet for a expertmatch that has already occurred');
      }
      
      data.expertmatch = expertmatch;
      data.user = user;

      console.log(`##debug [${new Date().toISOString()}] User ${user.email} created a expert bet`);

      return this.betRepository.save(this.betRepository.create(data));
    } catch (error) {
      this.handleServiceError(error);
    }
  }

  // Retrieve all bets
  async findAll(authorizationHeader: string) {
    try {
      await this.validateToken(authorizationHeader);

      return this.betRepository.find({
        relations: ['user', 'expertmatch', 'expertmatch.tournament'],
      });
    } catch (error) {
      this.handleServiceError(error);
    }
  }

  // Retrieve a single bet by ID
  async findOneById(id: number, authorizationHeader: string, clientIP: string) {
    try {
      this.logger.logFinnest(this, "");

      await this.validateToken(authorizationHeader);

      const user = await this.validateToken(authorizationHeader);
      const bet = await this.validateBetOwnership(id, user.id,clientIP);

      return bet;
    } catch (error) {
      this.handleServiceError(error);
    }
  }

  // Update a bet
  async update(id: number, data2: Partial<PublicExpertBet>, authorizationHeader: string, clientIP: string) {
    try {
      this.logger.logFinnest(this, "");

      const user = await this.validateToken(authorizationHeader);
      const bet = await this.validateBetOwnership(id, user.id, clientIP);
      const email = user.email;

      await this.validateBetEditable(bet.id);

        const data: Partial<ExpertBet> = this.toBet(data2);

      if (data.expertmatch && data.expertmatch.id) {
        const expertmatch = await this.betRepository.manager.findOne(Event, {
          where: { id: data.expertmatch.id },
        });

        if (!expertmatch) {
          throw new NotFoundException('expertmatch not found');
        }

        if (new Date(expertmatch.dateMatch) < new Date()) {
          this.logger.logFinnest(this,`## Debug : User ${email} tried to modify a PATCH request to modify a bet in expertmode while the match has ever begin`)
          this.logger.logHackedDebug(`${email} with ${clientIP} try a PATCH request hack to modify a Bet`,clientIP);


          throw new ForbiddenException('Cannot update a bet for a expertmatch that has already occurred');
        }
      }

   
      console.log(`##debug User ${user.email} edited Bet N° ${id}`);
      await this.betRepository.update(id, data);

      return this.findOneById(id, authorizationHeader, clientIP);
    } catch (error) {
      this.handleServiceError(error);
    }
  }

  // Delete a bet
  async delete(id: number, authorizationHeader: string, clientIP: string) {
    try {

      this.logger.logFinnest(this, "");


      const user = await this.validateToken(authorizationHeader);
      const bet = await this.validateBetOwnership(id, user.id, clientIP);

      await this.validateBetEditable(bet.id);

      console.log(`##debug User ${user.email} deleted Bet N° ${id}`);

      const result = await this.betRepository.delete(id);
      if (result.affected === 0) {
        throw new NotFoundException('Bet not found');
      }
    } catch (error) {
      this.handleServiceError(error);
    }
  }




  // Retrieve bets by user ID
  async findByUserId(userId: number, authorizationHeader: string) {
    try {

      this.logger.logFinnest(this, "");

      const user = await this.validateToken(authorizationHeader);

      if (Number(user.id) !== Number(userId)){
        console.log(`Debug: user.id=${user.id}, userId=${userId}, types: user.id=${typeof user.id}, userId=${typeof userId}`);

        throw new ForbiddenException('You do not have permission to access these bets');
      }

      return this.betRepository.find({
        where: { user: { id: userId } },
        relations: ['user', 'expertmatch'],
      });
    } catch (error) {
      this.logger.logErreur(error);
      this.handleServiceError(error);
    }
  }

  // Validate if a bet is editable
  private async validateBetEditable(betId: number): Promise<void> {
    const bet = await this.betRepository.findOne({
      where: { id: betId },
      relations: ['expertmatch'],
    });

    if (!bet) {
      throw new NotFoundException('Bet not found');
    }

    if (new Date(bet.expertmatch.dateMatch) < new Date()) {
      throw new ForbiddenException('Cannot modify a bet for a expertmatch that has already occurred');
    }
  }

  // Handle errors for better debugging and user feedback
  private handleServiceError(error: any): never {
    if (error instanceof UnauthorizedException) {
      throw new HttpException('Session expired or invalid token', HttpStatus.UNAUTHORIZED);
    } else {
      console.error(`Unhandled exception: ${error.message}`, error.stack);
      throw new HttpException('Unknown error occurred', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  private toPublicBet(bet: ExpertBet): PublicExpertBet {
    return {
      id: bet.id,
      predictedScoreA: bet.predictedScoreA,
      predictedScoreB: bet.predictedScoreB,
      isExactScore: bet.isExactScore,
      pointsEarned: bet.pointsEarned,
      expertmatch: bet.expertmatch,
      user: bet.user,

    };
  }
  private toBet(bet: Partial<PublicExpertBet>): Partial<ExpertBet> {
    return {
      id: bet.id,
      predictedScoreA: bet.predictedScoreA,
      predictedScoreB: bet.predictedScoreB,
      isExactScore: bet.isExactScore,
      pointsEarned: bet.pointsEarned,
      expertmatch: bet.expertmatch,
      user: bet.user,
    } as unknown as ExpertBet; 
  }
  
}
