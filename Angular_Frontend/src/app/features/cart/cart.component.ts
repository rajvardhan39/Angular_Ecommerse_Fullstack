import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  total = 0;
  
  // New properties for custom error handling
  showError = false;
  errorMessage = '';

  constructor(private cartService: CartService, private router: Router) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCart().subscribe({
      next: (res: any) => {
        const rawData = res.data || res.cart || res.items || res || [];
        this.cartItems = [...rawData].sort((a, b) => (a.id || 0) - (b.id || 0));
        this.calculateTotal();
      },
      error: (err) => console.error('Load cart failed', err)
    });
  }

  calculateTotal() {
    this.total = this.cartItems.reduce((sum, item) => {
      const price = Number(item.product?.price) || 0;
      const qty = Number(item.quantity) || 0;
      return sum + (price * qty);
    }, 0);
  }

  updateQuantity(itemId: any, quantity: any) {
    const qty = Number(quantity);
    const item = this.cartItems.find(i => (i.id || i._id) === itemId);
    if (qty <= 0 || isNaN(qty) || qty === item?.quantity) return;

    this.cartService.updateCart(itemId, qty).subscribe({
      next: () => this.loadCart(),
      error: (err) => console.error('Update failed', err)
    });
  }

  removeItem(itemId: any) {
    this.cartService.removeItem(itemId).subscribe({
      next: (res: any) => {
        this.loadCart();
        if (res && res.totalCount !== undefined) {
          this.cartService.updateCount(res.totalCount);
        }
      },
      error: (err) => console.error('Remove failed', err)
    });
  }

  trackById(index: number, item: any) {
    return item.id || item._id || index;
  }

  goToCheckOut() {
    for (const item of this.cartItems) {
      if (item.quantity > item.product.stock) {
        // Custom message logic
        this.errorMessage = `Sorry, "${item.product.name}" only has ${item.product.stock} units left in stock. Please adjust your quantity.`;
        this.showError = true;
        return;
      }
    }
    this.router.navigate(['/checkout']);
  }

  closeError() {
    this.showError = false;
  }
}