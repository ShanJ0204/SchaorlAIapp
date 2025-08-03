import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class ApplicationStats {
  @Field(() => Int)
  total: number;

  @Field(() => Int)
  submitted: number;

  @Field(() => Int)
  accepted: number;

  @Field(() => Int)
  rejected: number;
}