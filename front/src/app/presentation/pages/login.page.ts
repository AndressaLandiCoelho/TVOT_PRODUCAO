// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa a lógica da página login, coordenando os dados e as ações da interface. 𓆟
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { errorMessage } from '@presentation/core/error-message';
import { AuthState } from '@presentation/core/auth.state';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="login">
      <form class="login-card" (ngSubmit)="submit()">
        <div class="login-heading"><h1>TVOT</h1><p class="muted">Acesse com sua conta corporativa.</p></div>
        <label class="field">E-mail<input class="input" type="email" name="email" placeholder="seuNome@officetotal.com" autocomplete="username" [(ngModel)]="email" required></label>
        <label class="field">Senha<input class="input" type="password" name="password" placeholder="Digite sua senha" autocomplete="current-password" [(ngModel)]="password" required></label>
        @if (auth.restoreError()) {
          <p class="error" role="alert">{{ auth.restoreError() }}</p>
          <button class="link-button" type="button" [disabled]="loading()" (click)="restoreSession()">Tentar verificar a sessão novamente</button>
        }
        @if (error()) { <p class="error">{{ error() }}</p> }
        <button class="btn primary block" type="submit" [disabled]="loading() || !email || !password">
          @if (loading()) { Entrando… } @else { Entrar }
        </button>
      </form>
    </div>`,
})
export class LoginPage {
  readonly auth = inject(AuthState);
  private router = inject(Router);
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  // 𓆟 Envia as credenciais ao serviço de autenticação, controla o carregamento e encaminha o usuário após o sucesso. 𓆟
  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/calendario']),
      error: e => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }

  // 𓆟 Tenta restaurar a sessão e atualiza a tela conforme o resultado da verificação. 𓆟
  restoreSession(): void {
    this.loading.set(true);
    this.auth.restore().subscribe({
      next: restored => {
        this.loading.set(false);
        if (restored) this.router.navigate(['/calendario']);
      },
      error: error => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      },
    });
  }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
