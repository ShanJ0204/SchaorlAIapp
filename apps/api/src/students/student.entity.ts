import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Academic } from './academic.entity';
import { Extracurricular } from './extracurricular.entity';
import { Application } from '../applications/application.entity';

@Entity('students')
@ObjectType()
export class Student {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ unique: true, length: 254 })
  @Field()
  email: string;

  @Column({ length: 15, nullable: true })
  @Field({ nullable: true })
  phone?: string;

  @Column({ name: 'phone_number', length: 15, nullable: true })
  @Field({ nullable: true })
  phoneNumber?: string;

  @Column({ name: 'push_token', nullable: true })
  @Field({ nullable: true })
  pushToken?: string;

  @Column({ name: 'password_hash', nullable: true })
  passwordHash?: string;

  @Column({ name: 'full_name', length: 120, nullable: true })
  @Field({ nullable: true })
  fullName?: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  @Field({ nullable: true })
  dateOfBirth?: Date;

  @Column({ length: 20, nullable: true })
  @Field({ nullable: true })
  gender?: string;

  @Column({ name: 'family_income', type: 'int', nullable: true })
  @Field({ nullable: true })
  familyIncome?: number;

  @Column({ length: 120, nullable: true })
  @Field({ nullable: true })
  city?: string;

  @Column({ length: 120, nullable: true })
  @Field({ nullable: true })
  state?: string;

  @Column({ length: 120, default: 'India' })
  @Field()
  country: string;

  @Column({ name: 'profile_completed', default: false })
  @Field()
  profileCompleted: boolean;

  @Column({ name: 'email_verified', default: false })
  @Field()
  emailVerified: boolean;

  @Column({ name: 'phone_verified', default: false })
  @Field()
  phoneVerified: boolean;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @Field()
  updatedAt: Date;

  @OneToMany(() => Academic, academic => academic.student)
  @Field(() => [Academic])
  academics: Academic[];

  @OneToMany(() => Extracurricular, extra => extra.student)
  @Field(() => [Extracurricular])
  extracurriculars: Extracurricular[];

  @OneToMany(() => Application, application => application.student)
  @Field(() => [Application])
  applications: Application[];
}