import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application, ApplicationStatus } from './application.entity';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private applicationsRepository: Repository<Application>,
  ) {}

  async findByStudentId(studentId: string): Promise<Application[]> {
    return this.applicationsRepository.find({
      where: { studentId },
      relations: ['scholarship'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Application | null> {
    return this.applicationsRepository.findOne({
      where: { id },
      relations: ['student', 'scholarship'],
    });
  }

  async create(
    studentId: string,
    scholarshipId: string,
    essay?: string,
    documents?: string,
  ): Promise<Application> {
    // Check if application already exists
    const existingApplication = await this.applicationsRepository.findOne({
      where: { studentId, scholarshipId },
    });

    if (existingApplication) {
      throw new ConflictException('Application already exists for this scholarship');
    }

    const application = this.applicationsRepository.create({
      studentId,
      scholarshipId,
      essay,
      documents,
      status: ApplicationStatus.DRAFT,
    });

    return this.applicationsRepository.save(application);
  }

  async update(id: string, updateData: Partial<Application>): Promise<Application> {
    const application = await this.findById(id);
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    await this.applicationsRepository.update(id, updateData);
    return this.findById(id);
  }

  async submit(id: string): Promise<Application> {
    const application = await this.findById(id);
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (application.status !== ApplicationStatus.DRAFT) {
      throw new ConflictException('Application has already been submitted');
    }

    await this.applicationsRepository.update(id, {
      status: ApplicationStatus.SUBMITTED,
      submittedAt: new Date(),
    });

    return this.findById(id);
  }

  async getApplicationStats(studentId: string): Promise<{
    total: number;
    submitted: number;
    accepted: number;
    rejected: number;
  }> {
    const applications = await this.findByStudentId(studentId);
    
    return {
      total: applications.length,
      submitted: applications.filter(app => app.status === ApplicationStatus.SUBMITTED).length,
      accepted: applications.filter(app => app.status === ApplicationStatus.ACCEPTED).length,
      rejected: applications.filter(app => app.status === ApplicationStatus.REJECTED).length,
    };
  }
}