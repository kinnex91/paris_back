// src/matches/matches.controller.ts
import { Controller, Get, Post, Patch, Delete, Param, Body, NotFoundException } from '@nestjs/common';
import { ExpertMatchesService } from './expertmatches.service';
import { TournamentService } from '../tournaments/tournament.service'; // Adjust the import path

import { Tournament } from '../../entities/paris/v1/Tournament';

@Controller('expertmatches')
export class ExpertMatchesController {
  constructor(
    private readonly matchesService: ExpertMatchesService,
    private readonly tournamentService: TournamentService, // Inject TournamentService
  ) {}

  @Post()
  create(@Body() data: any) {
    return this.matchesService.create(data);
  }

  @Get()
  findAll() {
    return this.matchesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.matchesService.findOneById(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    if ('tournamentId' in data && data.tournamentId) {
      const tournament = await this.tournamentService.findOne(data.tournamentId); // Fetch Tournament
      if (!tournament) {
        throw new NotFoundException(`Tournament with ID ${data.tournamentId} not found`);
      }
      data.tournament = tournament; // Add the Tournament entity to the data object
      delete data.tournamentId; // Remove the tournamentId from the data object
    }

    return this.matchesService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: number) {
    return this.matchesService.delete(id);
  }
}
