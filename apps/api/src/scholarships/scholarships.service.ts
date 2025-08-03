import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import { Scholarship } from './scholarship.entity';

export interface ScholarshipFilter {
  search?: string;
  source?: string;
  minAmount?: number;
  maxAmount?: number;
  region?: string;
  activeOnly?: boolean;
}

export interface PaginationArgs {
  page?: number;
  limit?: number;
}

@Injectable()
export class ScholarshipsService {
  constructor(
    @InjectRepository(Scholarship)
    private scholarshipsRepository: Repository<Scholarship>,
  ) {}

  async findAll(
    filter: ScholarshipFilter = {},
    pagination: PaginationArgs = {},
  ): Promise<{ scholarships: Scholarship[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const queryBuilder = this.scholarshipsRepository.createQueryBuilder('scholarship');

    // Apply filters
    if (filter.search) {
      queryBuilder.andWhere(
        '(scholarship.title ILIKE :search OR scholarship.description ILIKE :search)',
        { search: `%${filter.search}%` }
      );
    }

    if (filter.source) {
      queryBuilder.andWhere('scholarship.source = :source', { source: filter.source });
    }

    if (filter.minAmount !== undefined) {
      queryBuilder.andWhere('scholarship.amount >= :minAmount', { minAmount: filter.minAmount });
    }

    if (filter.maxAmount !== undefined) {
      queryBuilder.andWhere('scholarship.amount <= :maxAmount', { maxAmount: filter.maxAmount });
    }

    if (filter.region) {
      queryBuilder.andWhere('scholarship.region = :region', { region: filter.region });
    }

    if (filter.activeOnly !== false) {
      queryBuilder.andWhere('scholarship.isActive = true');
      queryBuilder.andWhere('(scholarship.applicationEnd IS NULL OR scholarship.applicationEnd >= CURRENT_DATE)');
    }

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    // Order by relevance and date
    queryBuilder.orderBy('scholarship.createdAt', 'DESC');

    const [scholarships, total] = await queryBuilder.getManyAndCount();

    return { scholarships, total };
  }

  async findById(id: string): Promise<Scholarship | null> {
    return this.scholarshipsRepository.findOne({
      where: { id },
      relations: ['applications'],
    });
  }

  async create(scholarshipData: Partial<Scholarship>): Promise<Scholarship> {
    const scholarship = this.scholarshipsRepository.create(scholarshipData);
    return this.scholarshipsRepository.save(scholarship);
  }

  async update(id: string, updateData: Partial<Scholarship>): Promise<Scholarship> {
    await this.scholarshipsRepository.update(id, updateData);
    return this.findById(id);
  }

  async getUpcomingDeadlines(days: number = 7): Promise<Scholarship[]> {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    return this.scholarshipsRepository.find({
      where: {
        applicationEnd: Between(new Date(), endDate),
        isActive: true,
      },
      order: {
        applicationEnd: 'ASC',
      },
    });
  }
}