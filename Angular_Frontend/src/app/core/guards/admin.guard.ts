import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { map, filter, take } from 'rxjs';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.currentUser$.pipe(
  
    take(1), 
    map(user => {
   
      if (!user) {
        router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
        return false;
      }

      
      if (user.role !== 'ADMIN') {
        alert("Access Denied: Admin privileges required.");
        router.navigate(['/products']);
        return false;
      }

      return true;
    })
  );
};