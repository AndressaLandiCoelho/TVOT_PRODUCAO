// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Processa o retorno da autenticacao pelo OTHub.

import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthState } from '@presentation/core/auth.state';

@Component({
  selector: 'app-othub-callback',
  template: `
    <main class="login">
      <section class="login-card" aria-live="polite">
        <div class="login-heading"><h1>TVOT</h1></div>
        @if (loading()) {
          <p class="muted">Validando sua sessão do OTHub…</p>
        } @else {
          <p class="error" role="alert">{{ error() }}</p>
          <p class="muted">Volte ao portal OTHub e abra o TVOT novamente.</p>
        }
      </section>
    </main>`,
})
export class OthubCallbackPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthState);

  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    const hubToken = this.route.snapshot.queryParamMap.get('hub_token');

    // Remove tokens from the visible URL and browser history before making requests.
    window.history.replaceState(
      window.history.state,
      document.title,
      `${window.location.pathname}${window.location.hash}`,
    );

    if (!hubToken) {
      this.fail();
      return;
    }

    this.auth.loginWithOthub(hubToken).subscribe({
      next: () => this.router.navigateByUrl('/calendario', { replaceUrl: true }),
      error: () => this.fail(),
    });
  }

  private fail(): void {
    this.error.set('Não foi possível validar sua sessão no OTHub ou sua conta não tem acesso ao TVOT.');
    this.loading.set(false);
  }
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
