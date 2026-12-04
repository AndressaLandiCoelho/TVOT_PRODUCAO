// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Reúne operações de apresentação de guards usadas pelas páginas e componentes do frontend. 𓆟
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthState } from './auth.state';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthState);
  const router = inject(Router);

  // The OTHub launch URL already carries hub_token as a query parameter.
  const hubToken = new URL(state.url, 'http://tvot.local').searchParams.get('hub_token');
  if (hubToken) {
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        window.history.state,
        document.title,
        `${window.location.pathname}${window.location.hash}`,
      );
    }

    return auth.loginWithOthub(hubToken).pipe(
      map(() => router.createUrlTree(['/calendario'])),
      catchError(() => of(router.createUrlTree(['/sso/callback']))),
    );
  }

  return auth.restore().pipe(map(ok => {
    if (ok) return true;
    return router.createUrlTree(['/login']);
  }));
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthState);
  const router = inject(Router);
  return auth.restore().pipe(map(ok => {
    if (ok && auth.isAdmin()) return true;
    return router.createUrlTree(['/']);
  }));
};
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
