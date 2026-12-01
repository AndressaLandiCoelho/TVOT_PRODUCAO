// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os modelos de apresentacao de user view.
import { Role } from '../../../shared/domain/role';
import { User } from '../domain/user.entity';

/** ☆ ★ ✮ Formato de saída dos casos de uso: nunca expõe passwordHash nem o hash do token. ☆ ★ ✮ */
export interface UserView {
  id: number;
  name: string;
  email: string;
  roles: Role[];
  active: boolean;
}

// Cria ou converte to User View para o formato esperado.
export function toUserView(user: User): UserView {
  return {
    id: user.id as number,
    name: user.name,
    email: user.email.value,
    roles: user.roles,
    active: user.active,
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
