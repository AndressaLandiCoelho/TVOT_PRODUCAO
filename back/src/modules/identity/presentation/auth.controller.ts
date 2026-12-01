// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de auth controller.
import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../../../shared/presentation/auth/public.decorator';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { LoginDto } from './dtos';
import { IDENTITY_RATE_LIMIT_WINDOW_MS, LOGIN_ATTEMPTS_PER_WINDOW } from './rate-limits';

@Controller('auth')
@ApiTags('Auth')
@Public()
@UseGuards(ThrottlerGuard)
export class AuthController {
  // Inicializa a classe AuthController e suas dependencias.
  constructor(private readonly login: LoginUseCase) {}

  /** ☆ ★ ✮ Limite de 5 tentativas por minuto por IP: dificulta força bruta de senha. ☆ ★ ✮ */
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: LOGIN_ATTEMPTS_PER_WINDOW, ttl: IDENTITY_RATE_LIMIT_WINDOW_MS } })
  execute(@Body() dto: LoginDto) {
    return this.login.execute(dto);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
