// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de users controller.
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role';
import { AuthUser } from '../../../shared/presentation/auth/auth-user';
import { CurrentUser } from '../../../shared/presentation/auth/current-user.decorator';
import { Roles } from '../../../shared/presentation/auth/roles.decorator';
import { CreateUserUseCase } from '../application/use-cases/create-user.use-case';
import { ChangeOwnPasswordUseCase } from '../application/use-cases/change-own-password.use-case';
import { GetUserUseCase } from '../application/use-cases/get-user.use-case';
import { ListUsersUseCase } from '../application/use-cases/list-users.use-case';
import { ResetUserPasswordUseCase } from '../application/use-cases/reset-user-password.use-case';
import { SetUserActiveUseCase } from '../application/use-cases/set-user-active.use-case';
import { UpdateUserRolesUseCase } from '../application/use-cases/update-user-roles.use-case';
import { ChangeOwnPasswordDto, CreateUserDto, SetActiveDto, UpdateRolesDto } from './dtos';
import { PaginationQuery } from '../../../shared/presentation/pagination.dto';

@Controller('users')
@ApiTags('Usuários')
@ApiBearerAuth('JWT-auth')
export class UsersController {
  // Inicializa a classe UsersController e suas dependencias.
  constructor(
    private readonly createUser: CreateUserUseCase,
    private readonly listUsers: ListUsersUseCase,
    private readonly getUser: GetUserUseCase,
    private readonly updateRoles: UpdateUserRolesUseCase,
    private readonly setActive: SetUserActiveUseCase,
    private readonly changeOwnPassword: ChangeOwnPasswordUseCase,
    private readonly resetUserPassword: ResetUserPasswordUseCase,
  ) {}

  // ☆ ★ ✮ ---- qualquer usuário autenticado ---- ☆ ★ ✮
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.getUser.execute(user.id);
  }

  // Atualiza change Password conforme os dados recebidos.
  @Patch('me/password')
  @Roles(Role.EDITOR, Role.ADMIN)
  async changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangeOwnPasswordDto) {
    await this.changeOwnPassword.execute({ userId: user.id, ...dto });
    return { changed: true };
  }

  // ☆ ★ ✮ ---- somente ADMIN ---- ☆ ★ ✮
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.createUser.execute(dto);
  }

  // Lista ou organiza list para uso pela aplicacao.
  @Get()
  @Roles(Role.ADMIN)
  list(@Query() query: PaginationQuery) {
    return this.listUsers.execute(query);
  }

  // Implementa a operacao roles da classe UsersController.
  @Patch(':id/roles')
  @Roles(Role.ADMIN)
  roles(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRolesDto) {
    return this.updateRoles.execute({ userId: id, roles: dto.roles });
  }

  // Implementa a operacao active da classe UsersController.
  @Patch(':id/active')
  @Roles(Role.ADMIN)
  active(@Param('id', ParseIntPipe) id: number, @Body() dto: SetActiveDto) {
    return this.setActive.execute({ userId: id, active: dto.active });
  }

  @Patch(':id/password')
  @Roles(Role.ADMIN)
  async resetPassword(@Param('id', ParseIntPipe) id: number) {
    return { temporaryPassword: await this.resetUserPassword.execute(id) };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
