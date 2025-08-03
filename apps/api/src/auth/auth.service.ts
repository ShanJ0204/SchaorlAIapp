import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { StudentsService } from '../students/students.service';
import { Student } from '../students/student.entity';

@Injectable()
export class AuthService {
  constructor(
    private studentsService: StudentsService,
    private jwtService: JwtService,
  ) {}

  async register(email: string, password: string, fullName?: string): Promise<{ student: Student; token: string }> {
    // Check if user already exists
    const existingStudent = await this.studentsService.findByEmail(email);
    if (existingStudent) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await argon2.hash(password);

    // Create student
    const student = await this.studentsService.create({
      email,
      passwordHash,
      fullName,
    });

    // Generate JWT token
    const token = this.jwtService.sign({
      sub: student.id,
      email: student.email,
    });

    return { student, token };
  }

  async login(email: string, password: string): Promise<{ student: Student; token: string }> {
    // Find student
    const student = await this.studentsService.findByEmail(email);
    if (!student || !student.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await argon2.verify(student.passwordHash, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT token
    const token = this.jwtService.sign({
      sub: student.id,
      email: student.email,
    });

    return { student, token };
  }

  async validateUser(userId: string): Promise<Student> {
    return this.studentsService.findById(userId);
  }
}