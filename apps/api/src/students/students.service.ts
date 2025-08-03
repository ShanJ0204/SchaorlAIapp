import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './student.entity';
import { Academic } from './academic.entity';
import { Extracurricular } from './extracurricular.entity';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private studentsRepository: Repository<Student>,
    @InjectRepository(Academic)
    private academicsRepository: Repository<Academic>,
    @InjectRepository(Extracurricular)
    private extracurricularsRepository: Repository<Extracurricular>,
  ) {}

  async findById(id: string): Promise<Student> {
    const student = await this.studentsRepository.findOne({
      where: { id },
      relations: ['academics', 'extracurriculars', 'applications'],
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return student;
  }

  async findByEmail(email: string): Promise<Student | null> {
    return this.studentsRepository.findOne({
      where: { email },
      relations: ['academics', 'extracurriculars'],
    });
  }

  async create(studentData: Partial<Student>): Promise<Student> {
    const student = this.studentsRepository.create(studentData);
    return this.studentsRepository.save(student);
  }

  async update(id: string, updateData: Partial<Student>): Promise<Student> {
    await this.studentsRepository.update(id, updateData);
    return this.findById(id);
  }

  async addAcademic(studentId: string, academicData: Partial<Academic>): Promise<Academic> {
    const academic = this.academicsRepository.create({
      ...academicData,
      studentId,
    });
    return this.academicsRepository.save(academic);
  }

  async addExtracurricular(studentId: string, extraData: Partial<Extracurricular>): Promise<Extracurricular> {
    const extracurricular = this.extracurricularsRepository.create({
      ...extraData,
      studentId,
    });
    return this.extracurricularsRepository.save(extracurricular);
  }

  async updateProfileCompletion(studentId: string): Promise<void> {
    const student = await this.findById(studentId);
    const isComplete = !!(
      student.fullName &&
      student.dateOfBirth &&
      student.city &&
      student.state &&
      student.academics.length > 0
    );

    await this.studentsRepository.update(studentId, {
      profileCompleted: isComplete,
    });
  }
}