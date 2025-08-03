import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ObjectType, Field, ID, registerEnumType, Float } from '@nestjs/graphql';
import { Application } from '../applications/application.entity';

export enum ScholarshipSource {
  NSP = 'NSP',
  STATE = 'STATE',
  CORP = 'CORP',
  INTL = 'INTL',
  OTHER = 'OTHER'
}

registerEnumType(ScholarshipSource, {
  name: 'ScholarshipSource',
});

@Entity('scholarships')
@ObjectType()
export class Scholarship {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ type: 'varchar', length: 10 })
  @Field(() => ScholarshipSource)
  source: ScholarshipSource;

  @Column({ name: 'provider_name', length: 255, nullable: true })
  @Field({ nullable: true })
  providerName?: string;

  @Column({ length: 255 })
  @Field()
  title: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  description?: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  eligibility?: string;

  @Column({ type: 'decimal', nullable: true })
  @Field(() => Float, { nullable: true })
  amount?: number;

  @Column({ length: 3, default: 'INR' })
  @Field()
  currency: string;

  @Column({ name: 'application_start', type: 'date', nullable: true })
  @Field({ nullable: true })
  applicationStart?: Date;

  @Column({ name: 'application_end', type: 'date', nullable: true })
  @Field({ nullable: true })
  applicationEnd?: Date;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  url?: string;

  @Column({ length: 120, nullable: true })
  @Field({ nullable: true })
  region?: string;

  @Column({ name: 'is_active', default: true })
  @Field()
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  @Field()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @Field()
  updatedAt: Date;

  @OneToMany(() => Application, application => application.scholarship)
  @Field(() => [Application])
  applications: Application[];
}