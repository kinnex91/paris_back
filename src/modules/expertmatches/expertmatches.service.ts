// src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../entities/paris/v1/Event';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class ExpertMatchesService {
  constructor(
    @InjectRepository(Event)
    private readonly matchRepo: Repository<Event>,
  ) {}

  async create(data: Partial<Event>) {
    return this.matchRepo.save(this.matchRepo.create(data));
  }

  async findAll() {

    const events = await this.matchRepo.find({
      relations: ['tournament'],
    });
    return plainToInstance(Event, events, {
      strategy: 'exposeAll', 
    });


    return 
  }

  async findOneById(id: string) {
    const match = await this.matchRepo.findOne({ where: { id } });
    if (!match) throw new NotFoundException('Match not found');
    return match;
  }

  async update(id: string, data: Partial<Event>) {

   


    await this.matchRepo.update(id, data);
    return this.findOneById(id);
  }

  async delete(id: number) {
    const result = await this.matchRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException('Match not found');
  }
}
