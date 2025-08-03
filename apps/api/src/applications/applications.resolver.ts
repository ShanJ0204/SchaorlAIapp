import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Application } from './application.entity';
import { ApplicationsService } from './applications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateApplicationInput, UpdateApplicationInput } from './dto/application.input';
import { ApplicationStats } from './dto/application.types';

@Resolver(() => Application)
export class ApplicationsResolver {
  constructor(private applicationsService: ApplicationsService) {}

  @Query(() => [Application])
  @UseGuards(JwtAuthGuard)
  async myApplications(@Context() context): Promise<Application[]> {
    const userId = context.req.user.sub;
    return this.applicationsService.findByStudentId(userId);
  }

  @Query(() => Application, { nullable: true })
  @UseGuards(JwtAuthGuard)
  async application(@Args('id') id: string): Promise<Application | null> {
    return this.applicationsService.findById(id);
  }

  @Query(() => ApplicationStats)
  @UseGuards(JwtAuthGuard)
  async applicationStats(@Context() context): Promise<ApplicationStats> {
    const userId = context.req.user.sub;
    return this.applicationsService.getApplicationStats(userId);
  }

  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard)
  async createApplication(
    @Args('input') input: CreateApplicationInput,
    @Context() context,
  ): Promise<Application> {
    const userId = context.req.user.sub;
    return this.applicationsService.create(
      userId,
      input.scholarshipId,
      input.essay,
      input.documents,
    );
  }

  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard)
  async updateApplication(
    @Args('id') id: string,
    @Args('input') input: UpdateApplicationInput,
  ): Promise<Application> {
    return this.applicationsService.update(id, input);
  }

  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard)
  async submitApplication(@Args('id') id: string): Promise<Application> {
    return this.applicationsService.submit(id);
  }
}