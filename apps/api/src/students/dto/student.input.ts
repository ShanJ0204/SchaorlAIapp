import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsOptional, IsString, IsInt, IsDateString, IsEnum } from 'class-validator';
import { EducationLevel } from '../academic.entity';

@InputType()
export class UpdateProfileInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  fullName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  gender?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  familyIncome?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  city?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  state?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  country?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  phone?: string;
}

@InputType()
export class AddAcademicInput {
  @Field(() => EducationLevel)
  @IsEnum(EducationLevel)
  level: EducationLevel;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  boardUniversity?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  fieldOfStudy?: string;

  @Field({ nullable: true })
  @IsOptional()
  gpa?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  standardizedScores?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  yearOfPassing?: number;
}

@InputType()
export class AddExtracurricularInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  category?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  awards?: string;
}