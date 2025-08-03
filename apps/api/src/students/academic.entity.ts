import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { Student } from './student.entity';

export enum EducationLevel {
  TENTH = '10',
  TWELFTH = '12',
  UG = 'UG',
  PG = 'PG',
  PHD = 'PhD'
}

registerEnumType(EducationLevel, {
  name: 'EducationLevel',
});

@Entity('academics')
@ObjectType()
export class Academic {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ name: 'student_id' })
  studentId: string;

  @ManyToOne(() => Student, student => student.academics)
  @JoinColumn({ name: 'student_id' })
  @Field(() => Student)
  student: Student;

  @Column({ type: 'varchar', length: 10 })
  @Field(() => EducationLevel)
  level: EducationLevel;

  @Column({ name: 'board_university', length: 120, nullable: true })
  @Field({ nullable: true })
  boardUniversity?: string;

  @Column({ name: 'field_of_study', length: 120, nullable: true })
  @Field({ nullable: true })
  fieldOfStudy?: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @Field({ nullable: true })
  gpa?: number;

  @Column({ name: 'standardized_scores', type: 'text', nullable: true })
  @Field({ nullable: true })
  standardizedScores?: string;

  @Column({ name: 'year_of_passing', type: 'smallint', nullable: true })
  @Field({ nullable: true })
  yearOfPassing?: number;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;
}