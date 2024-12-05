import { Request } from 'express'; // Import the Request type for better typing
import { Controller, Get, Post, Patch, Delete, Param, Body, Headers, Req } from '@nestjs/common';
import { ExpertBetsService } from './expertbets.service';
import { Module, MiddlewareConsumer } from '@nestjs/common';
import { InactivityMiddleware } from '../../middlewares/inactivity.middleware';
import { PublicExpertBet} from '../../type/PublicExpertBet';
import { AuthService } from 'src/auth/auth.service';
import { LoggerUtils } from 'src/utils/LoggerUtils';

@Controller('expertbets')
export class ExpertBetsController {

  
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(InactivityMiddleware).forRoutes('*'); // Apply to `bets` routes only
  }
  constructor
  (
    private authService: AuthService,
    private readonly logger: LoggerUtils, // Injection gérée par NestJS
      private readonly expertBetsService: ExpertBetsService,
    
  ) { }

  @Post()
  create(@Body() data: any, @Headers('Authorization') authorizationHeader: string,@Req() req: Request) {

    this.authService.getUserFromToken(authorizationHeader);


    // Extract the IP address from the request object
    const clientIp: string =
      (Array.isArray(req.headers['x-forwarded-for'])
        ? req.headers['x-forwarded-for'][0]
        : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';


    return this.expertBetsService.create(data, authorizationHeader, clientIp);
  }

  @Get()
  findAll(@Headers('Authorization') authorizationHeader: string) {
    return this.expertBetsService.findAll(authorizationHeader);
  }

  @Get('user/:id')
  findAllForUser(@Param('id') id: number, @Headers('Authorization') authorizationHeader: string) {
    return this.expertBetsService.findByUserId(id, authorizationHeader);
  }

  @Get(':id')
  findOne(@Param('id') id: number, @Headers('Authorization') authorizationHeader: string,@Req() req: Request) {

    // Extract the IP address from the request object
    const clientIp: string =
      (Array.isArray(req.headers['x-forwarded-for'])
        ? req.headers['x-forwarded-for'][0]
        : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';


    return this.expertBetsService.findOneById(id, authorizationHeader,clientIp);
  }

  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() data: any,
    @Headers('Authorization') authorizationHeader: string,
    @Req() req: Request
  ) {


    this.authService.getUserFromToken(authorizationHeader);


    // Extract the IP address from the request object
    const clientIp: string =
      (Array.isArray(req.headers['x-forwarded-for'])
        ? req.headers['x-forwarded-for'][0]
        : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';

    return this.expertBetsService.update(id, data, authorizationHeader,clientIp);
  }

  @Delete(':id')
  delete(@Param('id') id: number, @Headers('Authorization') authorizationHeader: string,string,@Req() req: Request ) {

     // Extract the IP address from the request object
     const clientIp: string =
     (Array.isArray(req.headers['x-forwarded-for'])
       ? req.headers['x-forwarded-for'][0]
       : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';




    return this.expertBetsService.delete(id, authorizationHeader,clientIp);
  }


}
