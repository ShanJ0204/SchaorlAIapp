import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from './student.entity';
import { Academic } from './academic.entity';
import { Extracurricular } from './extracurricular.entity';
import { StudentsService } from './students.service';
import { StudentsResolver } from './students.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([Student, Academic, Extracurricular])],
  providers: [StudentsService, StudentsResolver],
  exports: [StudentsService],
})
export class StudentsModule {}