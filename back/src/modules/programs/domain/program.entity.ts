// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Representa a entidade de dominio program entity e suas regras.
import { ValidationError } from '../../../shared/domain/errors';

export const MIN_PROGRAM_NAME_LENGTH = 2;
export const MAX_PROGRAM_NAME_LENGTH = 120;

export interface ProgramProps {
  id: number | null;
  name: string;
  active: boolean;
  createdById: number;
  playerTokenHash: string | null;
}

export class Program {
  // Inicializa a classe Program e suas dependencias.
  private constructor(private readonly props: ProgramProps) {}

  // Cria ou converte create para o formato esperado.
  static create(input: { name: string; createdById: number }): Program {
    return new Program({
      id: null,
      name: Program.validName(input.name),
      active: true,
      createdById: input.createdById,
      playerTokenHash: null,
    });
  }

  // Implementa a operacao restore da classe Program.
  static restore(props: ProgramProps): Program {
    return new Program({ ...props });
  }

  // Implementa a operacao id da classe Program.
  get id() { return this.props.id; }
  // Implementa a operacao name da classe Program.
  get name() { return this.props.name; }
  // Implementa a operacao active da classe Program.
  get active() { return this.props.active; }
  // Cria ou converte created By Id para o formato esperado.
  get createdById() { return this.props.createdById; }
  // Implementa a operacao player Token Hash da classe Program.
  get playerTokenHash() { return this.props.playerTokenHash; }

  // Implementa a operacao rename da classe Program.
  rename(name: string): void {
    this.props.name = Program.validName(name);
  }

  // Atualiza set Active conforme os dados recebidos.
  setActive(active: boolean): void {
    this.props.active = active;
  }

  // Atualiza set Player Token Hash conforme os dados recebidos.
  setPlayerTokenHash(hash: string): void {
    this.props.playerTokenHash = hash;
  }

  // Implementa a operacao valid Name da classe Program.
  private static validName(raw: string): string {
    const name = (raw ?? '').trim();
    if (name.length < MIN_PROGRAM_NAME_LENGTH || name.length > MAX_PROGRAM_NAME_LENGTH) {
      throw new ValidationError(`O nome da programação deve ter entre ${MIN_PROGRAM_NAME_LENGTH} e ${MAX_PROGRAM_NAME_LENGTH} caracteres.`);
    }
    return name;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
