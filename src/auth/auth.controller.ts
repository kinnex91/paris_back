import { LoggerUtils } from 'src/utils/LoggerUtils';

import {
  Req,
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Post,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from '../entities/paris/v1/User';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express'; // Import the Request type for better typing
import * as dotenv from 'dotenv';


dotenv.config();

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService,
    private readonly logger: LoggerUtils, // Injection gérée par NestJS
  ) { }


  @Get('is-logged-in')
  async isLoggedIn(@Headers('Authorization') authorizationHeader: string) {
    if (!authorizationHeader) {
      return { isLoggedIn: false };
    }
    return await this.authService.isLoggedIn(authorizationHeader);
  }


  @Post('register')
  register(@Body() body: User) {
    return this.authService.register(body);
  }

  @Post('registerv3')
  registerv3(@Body() body: { user: User; token: string }) {
    return this.authService.registerv3(body.user, body.token);
  }

  @Post('login')
  login(@Body() body: { email: string; password: string },
  @Req() req: Request, // Inject the request object

  ) {
    if (body.email == null || body.email === 'undefined' || body.email === '')
      throw new BadRequestException('username is required');

    // Extract the IP address from the request object
    const clientIp: string =
      (Array.isArray(req.headers['x-forwarded-for'])
        ? req.headers['x-forwarded-for'][0]
        : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';

    this.logger.logFinnest(this,`Request login from IP : ${clientIp}`);

    this.logger.logFinnest(this,'#info#datalog#' + body.email + ' try to log on');
    return this.authService.login(body.email, body.password,clientIp);
  }

  @Get('logout')
  logout(@Headers('Authorization') authorizationHeader: string) {

    const msgToReturn = this.authService.logout(authorizationHeader);
    return { message: msgToReturn };
  }

  @Get('me')
  getMe(@Headers('Authorization') authorizationHeader: string) {
    return this.authService.getUserFromToken(authorizationHeader);
  }

  @Get('verify-email')
  async verifyEmail(@Query('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token is required');
    }
    await this.authService.verifyEmail(token);
    return { message: 'Email successfully verified' };
  }

  // Nouveau endpoint pour vérifier si l'utilisateur est administrateur
  @Get('is-admin')
  async isAdmin(@Headers('Authorization') authorizationHeader: string) {
    this.logger.logFinnest(this,"#debug is-admin called");
    if (!authorizationHeader) {
      throw new UnauthorizedException('Token JWT manquant');
    }
    return this.authService.checkIfAdmin(authorizationHeader);
  }


  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // This route will trigger Google authentication
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req) {
    const { email, username } = req.user;
    let user = await this.authService.findUserByEmail(email);

    if (!user) {
      // Register the new user
      user = await this.authService.registerGoogleUser(email, username);
    }

    // Generate JWT token
    const token = await this.authService.generateToken(user);
    return { accessToken: token };
  }

  @Post('google')
  async authenticateWithGoogle(@Body() body: { credential: string }) {
    const { credential } = body;

    if (!credential) {
      throw new BadRequestException('Google token is required');
    }

    // Validate and process the Google token
    return await this.authService.authenticateGoogleUser(credential);
  }


  @Post('send-verifypassword-and-validate-capatcha')
  async sendVerifypasswordAndValidateCapatcha(
    @Body() body: { email: string; captchaToken: string },
    @Req() req: Request, // Inject the request object
  ) {
    if (!body.email) {
      throw new BadRequestException('Email is required');
    }
    if (!body.captchaToken) {

      throw new BadRequestException('Captcha token is required');

      //throw new BadRequestException('Fonction will be implented soon (appproximatively in ends of november 2024 ...)');
    } else {
      //FEATURES-XXX003 coder la validation du cpatch sur l'api goole
    }

    // Extract the IP address from the request object
    const clientIp: string =
      (Array.isArray(req.headers['x-forwarded-for'])
        ? req.headers['x-forwarded-for'][0]
        : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';

    this.logger.logFinnest(this,`Request received from IP to regenerate a password link: ${clientIp}`);

    // Log the IP and pass it to the service layer if needed
    return await this.authService.sendVerifypasswordAndValidateCapatcha(body.email, body.captchaToken, clientIp);
  }



  @Post('protectedRoot-change-password')
  async changePassword(
    @Body() body: { email: string; token: string, password: string, captchaToken: string },
    @Req() req: Request, // Inject the request object
  ) {

    //FEATURES-Z002 Verify captchaToken by backend.

    // Extract the IP address from the request object
    const clientIp: string =
      (Array.isArray(req.headers['x-forwarded-for'])
        ? req.headers['x-forwarded-for'][0]
        : req.headers['x-forwarded-for']) || req.connection.remoteAddress || '';

    if (!this.authService.isValidUUIDv4(body.token)) {
      this.logger.logFinnest(this,`### Error in Request received from IP to change a password with the front page : ${clientIp}`);
      throw new BadRequestException('Error.');
    }


    this.logger.logFinnest(this,`Request received from IP to regenerate change a password with the change password link token: ${clientIp}`);

    // Log the IP and pass it to the service layer if needed
    return await this.authService.resetPassword(body.email, body.token, body.password, clientIp);
  }

}




