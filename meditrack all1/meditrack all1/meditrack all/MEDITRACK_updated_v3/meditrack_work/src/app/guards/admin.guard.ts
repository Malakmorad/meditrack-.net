import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const user = localStorage.getItem('adminUser');
  if (user) return true;
  router.navigate(['/admin-login']);
  return false;
};
