import { ObjectType, Field } from '@nestjs/graphql';
import { Student } from '../../students/student.entity';

@ObjectType()
export class AuthPayload {
  @Field(() => Student)
  student: Student;

  @Field()
  token: string;
}