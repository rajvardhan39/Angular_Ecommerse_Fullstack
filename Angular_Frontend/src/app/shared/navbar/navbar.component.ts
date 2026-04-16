import { Component, OnInit, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);

  isLoggedin = false;
  currentCount = 0;
  userRole: string | null = null;

  ngOnInit(): void {
   
    this.auth.currentUser$.subscribe({
      next: (user) => {
        if (user) {
          this.isLoggedin = true;
          this.userRole = user.role;
        } else {
          this.isLoggedin = false;
          this.userRole = null;
        }
      }
    });

    // 2. Subscribe to Cart Count
    this.cartService.cartCount$.subscribe({
      next: (count) => this.currentCount = count
    });

    this.cartService.getCart().subscribe();
  }

  logout() {
    this.auth.logout().subscribe({
      next: () => {
        // Clear the user stream on logout
        this.auth.setUser(null); 
        this.router.navigate(['/login']);
      },
      error: () => {
        this.auth.setUser(null);
        this.router.navigate(['/login']);
      }
    });
  }
}