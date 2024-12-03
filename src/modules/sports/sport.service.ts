import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sport } from '../../entities/paris/v1/Sport';

@Injectable()
export class SportService {
    constructor(
        @InjectRepository(Sport)
        private readonly sportRepository: Repository<Sport>,
    ) {}

    async importSportsData(sportsData: any[]) {
        try {
            for (const sport of sportsData) {
                const existingSport = await this.sportRepository.findOne({
                    where: { key: sport.key },
                });

                if (existingSport) {
                    // Update existing record
                    await this.sportRepository.update(
                        { key: sport.key },
                        {
                            group: sport.group,
                            title: sport.title,
                            description: sport.description,
                            active: sport.active,
                            hasOutrights: sport.has_outrights,
                        },
                    );
                } else {
                    // Insert new record
                    const newSport = this.sportRepository.create({
                        key: sport.key,
                        group: sport.group,
                        title: sport.title,
                        description: sport.description,
                        active: sport.active,
                        hasOutrights: sport.has_outrights,
                    });
                    await this.sportRepository.save(newSport);
                }
            }

            console.log('Sports data imported successfully');
        } catch (error) {
            console.error('Error importing sports data:', error.message);
            throw new Error('Failed to import sports data');
        }
    }

         // Find all sports
         async findAll(): Promise<Sport[]> {
          return  this.sportRepository.find();
         }

     // Find all sports
     async findAllLessLey(): Promise<Omit<Sport, 'key'>[]> {
        const sports = await this.sportRepository.find();
        return sports.map(({ key, ...rest }) => rest); // Exclude 'key' from the result
    }

  // Find a single sport by key
  async findOne(key: string): Promise<Sport | null> {
    console.log('####debug Searching for key:', key); // Log the key being searched
    const sport = await this.sportRepository.findOne({ where: { key: key } })
    console.log('####debug Found sport:', sport); // Log the result

    return sport;
  }

  // Create a new sport
  async create(sportData: Partial<Sport>): Promise<Sport> {
    const newSport = this.sportRepository.create(sportData);
    return this.sportRepository.save(newSport);
  }

  // Update an existing sport by key
  async update(key: string, sportData: Partial<Sport>): Promise<Sport> {
    const existingSport = await this.findOne(key);
    if (!existingSport) {
      throw new Error(`Sport with key '${key}' not found.`);
    }
    Object.assign(existingSport, sportData);
    return this.sportRepository.save(existingSport);
  }

  // Delete a sport by key
  async delete(key: string): Promise<void> {
    const existingSport = await this.findOne(key);
    if (!existingSport) {
      throw new Error(`Sport with key '${key}' not found.`);
    }
    await this.sportRepository.delete({ key });
  }
}
