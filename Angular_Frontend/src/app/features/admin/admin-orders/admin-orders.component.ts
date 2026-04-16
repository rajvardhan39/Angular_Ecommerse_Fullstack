import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '@core/services/admin.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css'
})

export class AdminOrdersComponent implements OnInit {
  private adminService = inject(AdminService);
  
  orders: any[] = [];
  filteredOrders: any[] = [];
  availableStatuses = ['PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  
  searchTerm: string = '';
  filterStatus: string = '';

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.adminService.getAllOrders().subscribe({
      next: (res: any) => {
        this.orders = res.data || [];
        this.applyFilters();
      },
      error: (err: any) => console.error('Load Error:', err)
    });
  }

  applyFilters(): void {
    const search = this.searchTerm.toLowerCase();
    this.filteredOrders = this.orders.filter(order => {
      const matchesSearch = 
        order.id.toString().includes(search) || 
        order.user?.name.toLowerCase().includes(search) ||
        order.user?.email.toLowerCase().includes(search);
      
      const matchesStatus = this.filterStatus ? order.status === this.filterStatus : true;
      return matchesSearch && matchesStatus;
    });
  }

  
  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'PLACED': 'status-placed',
      'SHIPPED': 'status-shipped',
      'DELIVERED': 'status-delivered',
      'CANCELLED': 'status-cancelled'
    };
    return map[status] || 'status-default';
  }

  onStatusChange(order: any): void {
    const newStatus = order.status;
    this.adminService.updateOrderStatus(order.id, newStatus).subscribe({
      next: () => {
        // No need to update order.status, already set by ngModel
        this.applyFilters(); 
      },
      error: (err) => {
        console.error('Update Error:', err);
        alert("Failed to update status");
        this.loadOrders(); 
      }
    });
  }

  getTotalRevenue(): number {
    return this.orders.reduce((acc, curr) => acc + Number(curr.totalAmount || 0), 0);
  }

  getPendingCount(): number {
    return this.orders.filter(o => o.status === 'PLACED').length;
  }
}