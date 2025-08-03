import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Authentication (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Registration', () => {
    it('should register a new user', () => {
      const registerMutation = `
        mutation {
          register(input: {
            email: "test@example.com"
            password: "password123"
            fullName: "Test User"
          }) {
            student {
              id
              email
              fullName
            }
            token
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query: registerMutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.register.student.email).toBe('test@example.com');
          expect(res.body.data.register.student.fullName).toBe('Test User');
          expect(res.body.data.register.token).toBeDefined();
        });
    });

    it('should not register user with existing email', async () => {
      const registerMutation = `
        mutation {
          register(input: {
            email: "duplicate@example.com"
            password: "password123"
            fullName: "Test User"
          }) {
            student {
              id
              email
            }
            token
          }
        }
      `;

      // First registration
      await request(app.getHttpServer())
        .post('/graphql')
        .send({ query: registerMutation })
        .expect(200);

      // Second registration with same email
      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query: registerMutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors[0].message).toContain('already exists');
        });
    });
  });

  describe('Login', () => {
    beforeEach(async () => {
      // Create a test user
      const registerMutation = `
        mutation {
          register(input: {
            email: "login@example.com"
            password: "password123"
            fullName: "Login User"
          }) {
            student { id }
            token
          }
        }
      `;

      await request(app.getHttpServer())
        .post('/graphql')
        .send({ query: registerMutation });
    });

    it('should login with valid credentials', () => {
      const loginMutation = `
        mutation {
          login(input: {
            email: "login@example.com"
            password: "password123"
          }) {
            student {
              email
              fullName
            }
            token
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query: loginMutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.login.student.email).toBe('login@example.com');
          expect(res.body.data.login.token).toBeDefined();
        });
    });

    it('should not login with invalid credentials', () => {
      const loginMutation = `
        mutation {
          login(input: {
            email: "login@example.com"
            password: "wrongpassword"
          }) {
            student {
              email
            }
            token
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query: loginMutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors[0].message).toContain('Invalid credentials');
        });
    });
  });
});