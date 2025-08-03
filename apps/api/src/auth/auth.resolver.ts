import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { AuthPayload } from './dto/auth.types';
import { RegisterInput, LoginInput } from './dto/auth.input';

@Resolver()
export class AuthResolver {
  constructor(private authService: AuthService) {}

  @Mutation(() => AuthPayload)
  async register(@Args('input') input: RegisterInput): Promise<AuthPayload> {
    const { student, token } = await this.authService.register(
      input.email,
      input.password,
      input.fullName,
    );

    return {
      student,
      token,
    };
  }

  @Mutation(() => AuthPayload)
  async login(@Args('input') input: LoginInput): Promise<AuthPayload> {
    const { student, token } = await this.authService.login(
      input.email,
      input.password,
    );

    return {
      student,
      token,
    };
  }
}