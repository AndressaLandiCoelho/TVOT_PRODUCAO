// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a lógica da página login, coordenando os dados e as ações da interface.
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthState } from '@presentation/core/auth.state';

@Component({
  selector: 'app-login',
  template: `
    <div class="login">
      <section class="login-card">
        <div class="login-heading"><h1>TVOT</h1></div>
        @if (loading()) {
          <p class="muted" role="status">Validando sua sessão do OTHub…</p>
        } @else if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
          <p class="muted">Volte ao portal OTHub e abra o TVOT novamente.</p>
        } @else {
          <p class="muted">Entre pelo portal OTHub.</p>
          <p class="muted">Faça login no OTHub e selecione o TVOT para acessar sua conta.</p>
        }
      </section>
    </div>`,
})
export class LoginPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthState);

  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    const hubToken = this.route.snapshot.queryParamMap.get('hub_token');
    if (!hubToken) return;

    this.loading.set(true);
    window.history.replaceState(
      window.history.state,
      document.title,
      `${window.location.pathname}${window.location.hash}`,
    );

    this.auth.loginWithOthub(hubToken).subscribe({
      next: () => this.router.navigateByUrl('/calendario', { replaceUrl: true }),
      error: () => {
        this.error.set('Não foi possível validar sua sessão no OTHub ou sua conta não tem acesso ao TVOT.');
        this.loading.set(false);
      },
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
