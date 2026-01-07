import { inject } from '@angular/core';

import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth';

export const superadminGuard: CanActivateFn = async() => {
  const auth = inject(AuthService);
  const router = inject(Router);

   if (auth.initializing()) {
    await new Promise<void>((resolve) => {
      const id = setInterval(() => {
        if (!auth.initializing()) {
          clearInterval(id);
          resolve();
        }
      }, 20);
    });
  }

  if (!auth.isLoggedIn()) {
    return router.parseUrl('/login');
  }

   await auth.refreshClaims(false);
    if (auth.isAdmin()) {
    return true;
  }

  return router.parseUrl('/forbidden');
};
