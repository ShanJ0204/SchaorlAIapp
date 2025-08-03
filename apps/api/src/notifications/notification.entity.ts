import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { Student } from '../students/student.entity';

export enum NotificationChannel {
  PUSH = 'PUSH',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  WHATSAPP = 'WHATSAPP'
}

registerEnumType(NotificationChannel, {
  name: 'NotificationChannel',
});

@Entity('notifications')
@ObjectType()
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ name: 'student_id' })
  studentId: string;

  @ManyToOne(() => Student)
  @JoinColumn({ name: 'student_id' })
  @Field(() => Student)
  student: Student;

  @Column({ length: 255 })
  @Field()
  title: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  message?: string;

  @Column({ type: 'varchar', length: 20 })
  @Field(() => NotificationChannel)
  channel: NotificationChannel;

  @Column({ name: 'sent_at', nullable: true })
  @Field({ nullable: true })
  sentAt?: Date;

  @Column({ name: 'read_at', nullable: true })
  @Field({ nullable: true })
  readAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;
}