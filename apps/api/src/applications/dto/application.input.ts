import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional, IsUUID } from 'class-validator';

@InputType()
export class CreateApplicationInput {
  @Field()
  @IsUUID()
  scholarshipId: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  essay?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  documents?: string;
}

@InputType()
export class UpdateApplicationInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  essay?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  documents?: string;
}