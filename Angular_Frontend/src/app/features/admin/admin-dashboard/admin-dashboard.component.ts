import { Component, inject, OnInit } from '@angular/core';
import { AdminService } from '@core/services/admin.service';
import { dashboard } from '@core/models/dashboard.model';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ProductService } from '@core/services/product.service';
import { Product } from '@core/models/product.model';
@Component({
  selector: 'app-admin-dashboard',
  imports: [CurrencyPipe,CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  stats!:dashboard['data']
  adminService = inject(AdminService);
  ngOnInit(): void {
       this.loadstats();
  }
  productService=inject(ProductService);
  showModel=false;  
  
  isloading=true;

  selectedProduct:Product | null=null;
  openProductDetails(product:Product)
  {
     this.selectedProduct=product;
     this.showModel=true;
     document.body.style.overflow='hidden';
  }

  closeModal()
  {
    this.showModel=false;
    this.selectedProduct=null;
    document.body.style.overflow='auto';
  }
  
  
  loadstats()
  {
     this.adminService.getStat().subscribe({
      next :(res:dashboard)=>{
              if(res.success)
              {
                this.stats=res.data
              }

              this.isloading=false;
      },

      error: (err) => {
      console.error('Dashboard Stats Error:', err);
      this.isloading = false;
      
    }
     })
  }

}
