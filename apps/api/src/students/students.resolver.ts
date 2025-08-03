import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Student } from './student.entity';
import { Academic } from './academic.entity';
import { Extracurricular } from './extracurricular.entity';
import { StudentsService } from './students.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileInput, AddAcademicInput, AddExtracurricularInput } from './dto/student.input';

@Resolver(() => Student)
export class StudentsResolver {
  constructor(private studentsService: StudentsService) {}

  @Query(() => Student)
  @UseGuards(JwtAuthGuard)
  async me(@Context() context): Promise<Student> {
    const userId = context.req.user.sub;
    return this.studentsService.findById(userId);
  }

  @Mutation(() => Student)
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Args('input') input: UpdateProfileInput,
    @Context() context,
  ): Promise<Student> {
    const userId = context.req.user.sub;
    
    // Convert date string to Date object if provided
    const updateData: any = { ...input };
    if (input.dateOfBirth) {
      updateData.dateOfBirth = new Date(input.dateOfBirth);
    }
    
    const updatedStudent = await this.studentsService.update(userId, updateData);
    await this.studentsService.updateProfileCompletion(userId);
    return updatedStudent;
  }

  @Mutation(() => Academic)
  @UseGuards(JwtAuthGuard)
  async addAcademic(
    @Args('input') input: AddAcademicInput,
    @Context() context,
  ): Promise<Academic> {
    const userId = context.req.user.sub;
    const academic = await this.studentsService.addAcademic(userId, input);
    await this.studentsService.updateProfileCompletion(userId);
    return academic;
  }

  @Mutation(() => Extracurricular)
  @UseGuards(JwtAuthGuard)
  async addExtracurricular(
    @Args('input') input: AddExtracurricularInput,
    @Context() context,
  ): Promise<Extracurricular> {
    const userId = context.req.user.sub;
    return this.studentsService.addExtracurricular(userId, input);
  }
}