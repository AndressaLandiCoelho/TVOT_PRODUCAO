// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define o contrato ou modelo UserRepository da camada de domínio do frontend. 𓆟
import { Observable } from 'rxjs';
import { User } from './user.entity';

export abstract class UserRepository {
  // 𓆟 Obtém os dados do usuário autenticado. 𓆟
  abstract me(): Observable<User>;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
