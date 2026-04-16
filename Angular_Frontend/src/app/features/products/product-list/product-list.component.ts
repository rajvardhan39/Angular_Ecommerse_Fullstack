import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  types: any[] = [];
  categories: any[] = [];
  subCategories: any[] = [];
  
  isLoggedIn: boolean = false;
  search: string = '';
  minPrice?: number;
  maxPrice?: number;
  
  selectedTypeId: string = '';
  selectedCategoryId: string = '';
  selectedSubCategoryId: string = '';
  
  page: number = 1;
  totalPages: number = 1;
  limit: number = 8;

  constructor(
    private productService: ProductService,
    private auth: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkAuthStatus();
    this.loadHierarchy();
    this.loadProducts();
  }

  checkAuthStatus(): void {
    if (this.auth.currentUser$) {
      this.auth.currentUser$.subscribe(user => {
        this.isLoggedIn = !!user;
      });
    }
    this.auth.getMe().subscribe({
      next: (res: any) => this.isLoggedIn = !!(res && res.data),
      error: () => this.isLoggedIn = false
    });
  }

  loadHierarchy(): void {
    this.productService.getHierarchy().subscribe({
      next: (res: any) => {
        this.types = res;
      },
      error: (err) => console.error(err)
    });
  }

  onTypeChange(): void {
    this.selectedCategoryId = '';
    this.selectedSubCategoryId = '';
    this.categories = [];
    this.subCategories = [];

    if (this.selectedTypeId) {
      const type = this.types.find(t => t.id === Number(this.selectedTypeId));
      this.categories = type ? type.categories : [];
    }
    this.onSearch();
  }

  onCategoryChange(): void {
    this.selectedSubCategoryId = '';
    this.subCategories = [];

    if (this.selectedCategoryId) {
      const category = this.categories.find(c => c.id === Number(this.selectedCategoryId));
      this.subCategories = category ? category.subCategories : [];
    }
    this.onSearch();
  }

  loadProducts(): void {
    const params = {
      search: this.search,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      typeId: this.selectedTypeId,
      categoryId: this.selectedCategoryId,
      subCategory: this.selectedSubCategoryId,
      page: this.page,
      limit: this.limit
    };

    this.productService.getProducts(params).subscribe({
      next: (res: any) => {
        this.products = res.Products || res.data || [];
        this.totalPages = res.totalpages || res.totalPages || 1;
      },
      error: (err) => console.error(err)
    });
  }

  onSearch(): void {
    this.page = 1; 
    this.loadProducts();
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevPages(): void {
    if (this.page > 1) {
      this.page--;
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  resetFilters(): void {
    this.search = '';
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.selectedTypeId = '';
    this.selectedCategoryId = '';
    this.selectedSubCategoryId = '';
    this.categories = [];
    this.subCategories = [];
    this.onSearch();
  }

  getToDetails(id: number): void {
    this.router.navigate(['/products', id]);
  }

  addToCart(event: Event, product: any): void {
    event.stopPropagation(); 
    if (!this.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }
    const cartData = { productId: product.id, quantity: 1 };
    this.cartService.addTocart(cartData).subscribe({
      next: (res: any) => {
        this.cartService.updateCount(res.totalCount);
        Swal.fire({
          title: 'Added to Bag!',
          text: `${product.name} is ready for checkout.`,
          icon: 'success',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });
      },
      error: (err) => console.error(err)
    });
  }
}