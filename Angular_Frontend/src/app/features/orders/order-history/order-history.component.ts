import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderItem } from '../../../core/models/order.model';
import { CartService } from '../../../core/services/cart.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './order-history.component.html',
  styleUrl: './order-history.component.css'
})
export class OrderHistoryComponent implements OnInit, OnDestroy {
  private readonly orderService = inject(OrderService);
  private readonly cartService = inject(CartService);
  router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  orders: Order[] = [];
  filteredOrders: Order[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  searchTerm: string = '';
  filterDate: string = '';
  selectedOrder: Order | null = null;
  stats = { totalSpent: 0, activeOrders: 0 };

  ngOnInit(): void {
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.orderService.getOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.orders = res ?? [];
          this.calculateStats();
          this.applyFilters();
          this.isLoading = false;
        },
        error: (err: Error) => {
          this.errorMessage = err.message || 'Failed to load order history.';
          this.isLoading = false;
          this.orders = [];
        }
      });
  }

  calculateStats() {
    this.stats.totalSpent = this.orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    this.stats.activeOrders = this.orders.filter(o => o.status === 'PLACED' || o.status === 'SHIPPED').length;
  }

  applyFilters() {
    const search = this.searchTerm.toLowerCase();
    this.filteredOrders = this.orders.filter(order => {
      const matchesSearch = order.id.toString().includes(search) || order.status.toLowerCase().includes(search);
      const matchesDate = this.filterDate ? (order.date + '').startsWith(this.filterDate) : true;
      return matchesSearch && matchesDate;
    });
  }

  viewDetails(orderId: number): void {
    if (orderId) {
      this.router.navigate(['/orders', orderId]);
    }
  }

  trackByOrderId(index: number, order: Order): number {
    return order.id;
  }



 
  // buyAgain(order: Order): void {
  //   alert("hello");
  //   if (order.items && order.items.length) {
  //     order.items.forEach((item: OrderItem) => {
  //       this.cartService.addTocart({ productId: item.productId, quantity: item.quantity }).subscribe();
  //     });
  //     alert('Items added to cart!');
  //   }
  // }
  

  
  printInvoice(order: Order): void {
    this.selectedOrder = order;
    
  
    setTimeout(() => {
      window.print();
   
      setTimeout(() => this.selectedOrder = null, 500);
    }, 100);
  }
  closeInvoice(): void {
    this.selectedOrder = null;
  }
}