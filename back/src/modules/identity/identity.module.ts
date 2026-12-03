// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de identity module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { ChangeOwnPasswordUseCase } from './application/use-cases/change-own-password.use-case';
import { GetUserUseCase } from './application/use-cases/get-user.use-case';
import { ListUsersUseCase } from './application/use-cases/list-users.use-case';
import { LoginWithOthubUseCase } from './application/use-cases/login-with-othub.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { ResetUserPasswordUseCase } from './application/use-cases/reset-user-password.use-case';
import { SetUserActiveUseCase } from './application/use-cases/set-user-active.use-case';
import { UpdateUserRolesUseCase } from './application/use-cases/update-user-roles.use-case';
import { InitialAdminPolicy } from './application/initial-admin.policy';
import { AccessTokenIssuer } from './domain/access-token-issuer';
import { PasswordHasher } from './domain/password-hasher';
import { UserRepository } from './domain/user.repository';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher';
import { JwtAccessTokenIssuer } from './infrastructure/jwt-access-token-issuer';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { OthubIdentityProvider } from './infrastructure/othub-identity.provider';
import { ExternalIdentityProvider } from './domain/external-identity.provider';
import { AuthController } from './presentation/auth.controller';
import { IDENTITY_RATE_LIMIT_WINDOW_MS, IDENTITY_REQUESTS_PER_WINDOW } from './presentation/rate-limits';
import { UsersController } from './presentation/users.controller';

/** ☆ ★ ✮ Aqui acontece a "injeção de dependência": cada porta (domínio) é ligada a um adaptador (infra). ☆ ★ ✮ */
@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: IDENTITY_RATE_LIMIT_WINDOW_MS, limit: IDENTITY_REQUESTS_PER_WINDOW }])],
  controllers: [AuthController, UsersController],
  providers: [
    LoginWithOthubUseCase,
    LoginUseCase,
    ResetUserPasswordUseCase,
    ChangeOwnPasswordUseCase,
    CreateUserUseCase,
    ListUsersUseCase,
    GetUserUseCase,
    UpdateUserRolesUseCase,
    SetUserActiveUseCase,
    {
      provide: InitialAdminPolicy,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new InitialAdminPolicy(config.get<string>('SEED_ADMIN_EMAIL') ?? ''),
    },
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: AccessTokenIssuer, useClass: JwtAccessTokenIssuer },
    { provide: ExternalIdentityProvider, useClass: OthubIdentityProvider },
  ],
  exports: [UserRepository],
})
export class IdentityModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
