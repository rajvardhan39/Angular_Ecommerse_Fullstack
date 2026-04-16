import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from '@core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: () => {
      const router = inject(Router);
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        return user.role === 'ADMIN' ? '/admin/products' : '/products';
      }
      return '/products';
    }
  },
  {
    path: 'login',
    loadComponent: () => import("./features/auth/login/login.component")
      .then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import("./features/auth/register/register.component")
      .then(m => m.RegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import("./features/auth/forgot-password/forgot-password.component")
      .then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () => import("./features/auth/reset-password/reset-password.component")
      .then(m => m.ResetPasswordComponent)
  },
  {
    path: 'products',
    loadComponent: () => import('./features/products/product-list/product-list.component')
      .then(m => m.ProductListComponent)
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./features/products/product-details/product-details.component')
      .then(m => m.ProductDetailsComponent)
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import("./features/cart/cart.component")
      .then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import("./features/checkout/checkout/checkout.component")
      .then(m => m.CheckoutComponent)
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    loadComponent: () => import("./features/orders/order-details/order-details.component")
      .then(m => m.OrderDetailsComponent)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import("./features/orders/order-history/order-history.component")
      .then(m => m.OrderHistoryComponent)
  },
  {
    path:'user-pro',
    canActivate:[authGuard],
    loadComponent:()=>import('./features/userprofile/userprofile.component')
    .then(m=>m.UserprofileComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadChildren: () => import('./features/admin/admin.routes')
      .then(m => m.ADMIN_ROUTES)
  },
  {
    path: '**',
    redirectTo: 'products'
  }
];