// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Representa a entidade de dominio user entity e suas regras.
import { ValidationError } from '../../../shared/domain/errors';
import { Role } from '../../../shared/domain/role';
import { Email } from './email.vo';

export const MIN_USER_NAME_LENGTH = 2;
export const MAX_USER_NAME_LENGTH = 120;

export interface UserProps {
  id: number | null;
  name: string;
  email: Email;
  passwordHash: string;
  roles: Role[];
  active: boolean;
}

/** ☆ ★ ✮
 * Entidade (aggregate root) User. Tem identidade (id) e invariantes:
 *  - nome dentro dos limites MIN_USER_NAME_LENGTH e MAX_USER_NAME_LENGTH
 *  - pelo menos um papel (ADMIN e/ou EDITOR)
 * O construtor é privado: só se cria via create() (novo) ou restore() (vindo do banco).
 ☆ ★ ✮ */
export class User {
  // Inicializa a classe User e suas dependencias.
  private constructor(private readonly props: UserProps) {}

  // Cria ou converte create para o formato esperado.
  static create(input: { name: string; email: string; passwordHash: string; roles: Role[] }): User {
    return new User({
      id: null,
      name: User.validName(input.name),
      email: Email.create(input.email),
      passwordHash: input.passwordHash,
      roles: User.validRoles(input.roles),
      active: true,
    });
  }

  // Implementa a operacao restore da classe User.
  static restore(props: UserProps): User {
    return new User({ ...props, roles: [...props.roles] });
  }

  // Implementa a operacao id da classe User.
  get id() { return this.props.id; }
  // Implementa a operacao name da classe User.
  get name() { return this.props.name; }
  // Implementa a operacao email da classe User.
  get email() { return this.props.email; }
  // Implementa a operacao password Hash da classe User.
  get passwordHash() { return this.props.passwordHash; }
  // Implementa a operacao roles da classe User.
  get roles(): Role[] { return [...this.props.roles]; }
  // Implementa a operacao active da classe User.
  get active() { return this.props.active; }
  // Verifica a condicao de is Admin e aplica as validacoes necessarias.
  get isAdmin() { return this.props.roles.includes(Role.ADMIN); }

  // Atualiza change Roles conforme os dados recebidos.
  changeRoles(roles: Role[]): void {
    this.props.roles = User.validRoles(roles);
  }

  hasSameRoles(roles: Role[]): boolean {
    const requestedRoles = User.validRoles(roles);
    return this.props.roles.length === requestedRoles.length &&
      this.props.roles.every(role => requestedRoles.includes(role));
  }

  // Implementa a operacao activate da classe User.
  activate(): void { this.props.active = true; }
  // Implementa a operacao deactivate da classe User.
  deactivate(): void { this.props.active = false; }

  // Implementa a operacao valid Name da classe User.
  private static validName(raw: string): string {
    const name = (raw ?? '').trim();
    if (name.length < MIN_USER_NAME_LENGTH || name.length > MAX_USER_NAME_LENGTH) {
      throw new ValidationError(`O nome deve ter entre ${MIN_USER_NAME_LENGTH} e ${MAX_USER_NAME_LENGTH} caracteres.`);
    }
    return name;
  }

  // Implementa a operacao valid Roles da classe User.
  private static validRoles(roles: Role[]): Role[] {
    const valid = Object.values(Role) as Role[];
    const unique = [...new Set(roles ?? [])];
    if (unique.length === 0 || unique.some((r) => !valid.includes(r))) {
      throw new ValidationError('Informe ao menos um papel válido (ADMIN, EDITOR).');
    }
    return unique;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
