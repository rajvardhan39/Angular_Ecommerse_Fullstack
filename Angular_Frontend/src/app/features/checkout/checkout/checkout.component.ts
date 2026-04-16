import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Required for *ngFor and pipes
import { FormsModule } from '@angular/forms';   // Required for [(ngModel)]
import { CartService } from '../../../core/services/cart.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule], // Add these here
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  cartItems: any[] = [];
  total = 0;
  paymentMethod: string = 'COD';

  constructor(private cartService: CartService,
    private router:Router
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }
// Inside CheckoutComponent
loadCart() {
  this.cartService.getCart().subscribe((res: any) => {
    this.cartItems = res.data || res.items || res;
    
   
    const outOfStockItems = this.cartItems.filter(item => item.quantity > item.product.stock);
    
    if (outOfStockItems.length > 0) {
      const names = outOfStockItems.map(i => i.product.name).join(', ');
      alert(`Some items in your cart (${names}) exceed available stock. Please go back to the cart and adjust quantities.`);
    }

    this.calculateTotal();
  });
}

  calculateTotal() {
    this.total = this.cartItems.reduce(
      (sum, item) => sum + (item.product.price * item.quantity), 0
    );
  }

 placeOrder() {
  this.cartService.placeOrder(this.paymentMethod).subscribe({
    next: (res: any) => {
      alert("Success! Your order ID is: " + res.orderId);
      
    
      this.cartItems = [];
      this.total = 0;
      
      // 2. IMPORTANT: Update the Navbar Cart Badge to 0
      this.cartService.updateCount(0); 
      
     
      this.router.navigate(['/orders']); 
    },
    error: (err) => {
      // This will show the "Insufficient Stock" message from the backend
      console.log(this.paymentMethod);
      alert(err.error?.message || "Something went wrong");
    }
  });
}
}