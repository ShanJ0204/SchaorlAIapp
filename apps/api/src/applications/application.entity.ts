import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Unique } from 'typeorm';
import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { Student } from '../students/student.entity';
import { Scholarship } from '../scholarships/scholarship.entity';

export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED'
}

registerEnumType(ApplicationStatus, {
  name: 'ApplicationStatus',
});

@Entity('applications')
@ObjectType()
@Unique(['studentId', 'scholarshipId'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ name: 'student_id' })
  studentId: string;

  @ManyToOne(() => Student, student => student.applications)
  @JoinColumn({ name: 'student_id' })
  @Field(() => Student)
  student: Student;

  @Column({ name: 'scholarship_id' })
  scholarshipId: string;

  @ManyToOne(() => Scholarship, scholarship => scholarship.applications)
  @JoinColumn({ name: 'scholarship_id' })
  @Field(() => Scholarship)
  scholarship: Scholarship;

  @Column({ type: 'varchar', length: 20, default: ApplicationStatus.DRAFT })
  @Field(() => ApplicationStatus)
  status: ApplicationStatus;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  essay?: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  documents?: string;

  @Column({ name: 'submitted_at', nullable: true })
  @Field({ nullable: true })
  submittedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @Field()
  updatedAt: Date;
}