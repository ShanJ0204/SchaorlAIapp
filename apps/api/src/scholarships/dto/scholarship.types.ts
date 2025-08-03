import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Scholarship } from '../scholarship.entity';

@ObjectType()
export class ScholarshipConnection {
  @Field(() => [Scholarship])
  scholarships: Scholarship[];

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  page: number;

  @Field(() => Int)
  limit: number;

  @Field()
  hasNextPage: boolean;

  @Field()
  hasPreviousPage: boolean;
}