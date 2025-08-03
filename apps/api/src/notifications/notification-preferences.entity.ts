import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Unique } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Student } from '../students/student.entity';

@Entity('notification_preferences')
@ObjectType()
@Unique(['studentId'])
export class NotificationPreferences {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ name: 'student_id' })
  @Field()
  studentId: string;

  @Column({ name: 'email_enabled', default: true })
  @Field()
  emailEnabled: boolean;

  @Column({ name: 'sms_enabled', default: false })
  @Field()
  smsEnabled: boolean;

  @Column({ name: 'push_enabled', default: true })
  @Field()
  pushEnabled: boolean;

  @Column({ name: 'deadline_reminders', default: true })
  @Field()
  deadlineReminders: boolean;

  @Column({ name: 'new_matches', default: true })
  @Field()
  newMatches: boolean;

  @Column({ name: 'application_updates', default: true })
  @Field()
  applicationUpdates: boolean;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @Field()
  updatedAt: Date;

  @ManyToOne(() => Student)
  @JoinColumn({ name: 'student_id' })
  @Field(() => Student)
  student: Student;
}