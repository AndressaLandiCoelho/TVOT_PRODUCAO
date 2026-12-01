// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a bcrypt password hasher.
import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PasswordHasher } from '../domain/password-hasher';

const BCRYPT_SALT_ROUNDS = 10;

// ☆ ★ ✮ bcryptjs = implementação em JS puro (não precisa compilar nada, ótimo p/ estudo e Windows). ☆ ★ ✮
@Injectable()
export class BcryptPasswordHasher extends PasswordHasher {
  // Verifica a condicao de hash e aplica as validacoes necessarias.
  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, BCRYPT_SALT_ROUNDS);
  }
  // Implementa a operacao compare da classe BcryptPasswordHasher.
  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
