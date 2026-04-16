import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent implements OnInit {
  product: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.productService.getProductById(id).subscribe({
        next: (res: any) => {
          this.product = res.data || res.product || res;
        },
        error: (err) => console.error('Product fetch failed:', err)
      });
    }

    this.auth.getMe().subscribe();
  }

  addToCart(): void {
    if (!this.auth.isUserLoggedIn) {
      alert("Please login to add items to cart");
      this.router.navigate(['/login']);
      return;
    }

    const data = {
      productId: this.product.id,
      quantity: 1
    };

    this.cartService.addTocart(data).subscribe({
      next: (res: any) => {
        if (res.newStock !== undefined) {
          this.product.stock = res.newStock;
        }
        this.cartService.updateCount(res.totalCount);
        alert("Added to cart successfully");
      },
      error: (err) => {
        alert("Error adding to cart");
        console.error(err);
      }
    });
  }
}