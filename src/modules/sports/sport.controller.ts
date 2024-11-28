import { Controller, Get, Post, Put, Delete, Param, Body, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { SportService } from './sport.service';
import { Sport } from '../../entities/paris/v1/Sport';
import { Omit } from 'utility-types'; // Optional if you want to use Omit directly

@Controller('sports')
export class SportController {
  constructor(private readonly sportService: SportService) {}

  // Get all sports
  @Get()
  async findAll(): Promise<Sport[]> {
    return this.sportService.findAll(); // Returns sports without 'key'
  }

    // Get all sports
  

  // Get a single sport by key
  @Get(':key')
  async findOne(@Param('key') key: string): Promise<Sport> {
    const sport = await this.sportService.findOne(key);
    if (!sport) {
      throw new NotFoundException(`Sport with key '${key}' not found.`);
    }
    return sport;
  }

  // Create a new sport
  @Post()
  async create(@Body() sportData: Partial<Sport>): Promise<Sport> {
    throw new UnauthorizedException("Unauthorized");
    //return this.sportService.create(sportData);
  }

  // Update an existing sport by key
  @Put(':key')
  async update(@Param('key') key: string, @Body() sportData: Partial<Sport>): Promise<Sport> {
    throw new UnauthorizedException("Unauthorized");
    //return this.sportService.update(key, sportData);
  }

  // Delete a sport by key
  @Delete(':key')
  async remove(@Param('key') key: string): Promise<void> {
    throw new UnauthorizedException("Unauthorized");
    //return this.sportService.delete(key);
  }
}
