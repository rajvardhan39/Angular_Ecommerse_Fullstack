import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.css'
})
export class AdminCategoriesComponent implements OnInit {
  private adminService = inject(AdminService);

  
  types: any[] = [];
  categories: any[] = [];
  subCategories: any[] = [];

  newType = { name: '' };
  newCategory = { name: '', typeId: '' };
  newSubCategory = { name: '', categoryId: '' };

  ngOnInit(): void {
    this.loadAllData();
  }

  loadAllData(): void {
  
    this.adminService.getTypes().subscribe((res: any) => {
      this.types = Array.isArray(res) ? res : (res.data || []);
    });

    this.adminService.getCategories().subscribe((res: any) => {
      this.categories = Array.isArray(res) ? res : (res.data || []);
    });

    this.adminService.getSubCategories().subscribe((res: any) => {
      this.subCategories = Array.isArray(res) ? res : (res.data || []);
    });
  }

  addType(): void {
    if (!this.newType.name) return;
    this.adminService.addType(this.newType).subscribe(() => {
      this.newType.name = '';
      this.loadAllData();
    });
  }

  addCategory(): void {
    if (!this.newCategory.name || !this.newCategory.typeId) return;
    this.adminService.addCategory(this.newCategory).subscribe(() => {
      this.newCategory.name = '';
      this.loadAllData();
    });
  }

  addSubCategory(): void {
    if (!this.newSubCategory.name || !this.newSubCategory.categoryId) return;
    this.adminService.addSubCategory(this.newSubCategory).subscribe(() => {
      this.newSubCategory.name = '';
      this.loadAllData();
    });
  }
}