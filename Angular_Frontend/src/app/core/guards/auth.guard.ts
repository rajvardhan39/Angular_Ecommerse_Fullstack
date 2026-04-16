import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, map, of } from 'rxjs';
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  
  if (auth.isUserLoggedIn) {
    return true;
  }

  
  return auth.getMe().pipe(
    map(res => !!res.data),
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    })
  );
};
