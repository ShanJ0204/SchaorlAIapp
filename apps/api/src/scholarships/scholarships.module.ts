import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Scholarship } from './scholarship.entity';
import { ScholarshipsService } from './scholarships.service';
import { ScholarshipsResolver } from './scholarships.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([Scholarship])],
  providers: [ScholarshipsService, ScholarshipsResolver],
  exports: [ScholarshipsService],
})
export class ScholarshipsModule {}