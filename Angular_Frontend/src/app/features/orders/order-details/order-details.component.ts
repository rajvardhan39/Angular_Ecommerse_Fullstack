import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Order } from '@core/models/order.model';
import { OrderService } from '@core/services/order.service';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly orderService = inject(OrderService);
  private readonly destroy$ = new Subject<void>();

  order: Order | null = null;
  isLoading = true;
  errorMessage: string | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    
    if (id) {
      this.loadOrder(Number(id));
    } else {
      this.errorMessage = 'No Order ID provided.';
      this.isLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrder(id: number): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.orderService.getOrderDetails(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res:any) => {
          console.log(res);
          this.order = res; 
          this.isLoading = false;
        },
        error: (err: Error) => {
          this.errorMessage = err.message || 'Could not retrieve order details.';
          this.isLoading = false;
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}