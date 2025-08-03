import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Scholarship } from './scholarship.entity';
import { ScholarshipsService } from './scholarships.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ScholarshipConnection } from './dto/scholarship.types';
import { ScholarshipFilterInput } from './dto/scholarship.input';

@Resolver(() => Scholarship)
export class ScholarshipsResolver {
  constructor(private scholarshipsService: ScholarshipsService) {}

  @Query(() => ScholarshipConnection)
  @UseGuards(JwtAuthGuard)
  async scholarships(
    @Args('page', { type: () => Int, nullable: true, defaultValue: 1 }) page: number,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 }) limit: number,
    @Args('filter', { nullable: true }) filter?: ScholarshipFilterInput,
  ): Promise<ScholarshipConnection> {
    const { scholarships, total } = await this.scholarshipsService.findAll(
      filter || {},
      { page, limit }
    );

    return {
      scholarships,
      total,
      page,
      limit,
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    };
  }

  @Query(() => Scholarship, { nullable: true })
  @UseGuards(JwtAuthGuard)
  async scholarship(@Args('id') id: string): Promise<Scholarship | null> {
    return this.scholarshipsService.findById(id);
  }

  @Query(() => [Scholarship])
  @UseGuards(JwtAuthGuard)
  async upcomingDeadlines(
    @Args('days', { type: () => Int, nullable: true, defaultValue: 7 }) days: number,
  ): Promise<Scholarship[]> {
    return this.scholarshipsService.getUpcomingDeadlines(days);
  }
}