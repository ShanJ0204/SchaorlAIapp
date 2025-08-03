import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Student } from './student.entity';

@Entity('extracurriculars')
@ObjectType()
export class Extracurricular {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ name: 'student_id' })
  studentId: string;

  @ManyToOne(() => Student, student => student.extracurriculars)
  @JoinColumn({ name: 'student_id' })
  @Field(() => Student)
  student: Student;

  @Column({ length: 120, nullable: true })
  @Field({ nullable: true })
  category?: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  description?: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  awards?: string;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;
}