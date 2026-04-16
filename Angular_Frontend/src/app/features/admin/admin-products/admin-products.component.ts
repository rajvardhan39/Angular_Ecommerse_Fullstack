import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '@core/services/product.service';
import { AdminService } from '@core/services/admin.service'; // Added this
import { Product } from '@core/models/product.model';
@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.css'
})
export class AdminProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private adminService = inject(AdminService); // Inject AdminService
  private fb = inject(FormBuilder);

showDeleteConfirm = false;
productToDeleteId: number | null = null;

  viewProduct:Product| null=null;
  showview=false;

  openViewDetails(product: any): void {
    this.viewProduct = product;
    this.showview = true;
    document.body.style.overflow = 'hidden'; 
  }



  closeViewModal(): void {
    this.showview = false;
    document.body.style.overflow = 'auto'; 
  }

  editFromView(product: any): void {
    this.closeViewModal();
    setTimeout(() => {
      this.editProduct(product);
    }, 0);
  }
  filterValues={
    typeId:'',
    categoryId:'',
    subCategoryId:'',
    searchQuery:''
  }

  filteredFilterCategories: any[] = [];
filteredFilterSubCategories: any[] = [];



  


  products: any[] = [];
  
  // Data for hierarchy
  types: any[] = [];
  categories: any[] = [];
  subCategories: any[] = [];
  
  // Filtered lists for the dropdowns
  filteredCategories: any[] = [];
  filteredSubCategories: any[] = [];

  productForm: FormGroup;
  selectedFile: File | null = null;
  isEditMode = false;
  currentProductId: number | null = null;
  showForm = false;

  constructor() {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(1)]],
      stock: [0, [Validators.required, Validators.min(1)]],
      typeId: [''], // Helper field
      categoryId: [''], // Helper field
      subCategoryId: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadHierarchyData();
  }

  loadHierarchyData(): void {
    this.adminService.getTypes().subscribe(res => this.types = res as any[]);
    this.adminService.getCategories().subscribe(res => this.categories = res as any[]);
    this.adminService.getSubCategories().subscribe(res => this.subCategories = res as any[]);
  }

  // When Type changes, filter categories
  onTypeChange(typeId: any): void {
    this.filteredCategories = this.categories.filter(c => c.type?.id == typeId);
    this.filteredSubCategories = [];
    this.productForm.patchValue({ categoryId: '', subCategoryId: '' });
  }

  // When Category changes, filter subcategories
  onCategoryChange(catId: any): void {
    this.filteredSubCategories = this.subCategories.filter(s => s.category?.id == catId);
    this.productForm.patchValue({ subCategoryId: '' });
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (res: any) => this.products = res.Products || [],
      error: (err: any) => console.error(err)
    });
  }

  submitProduct(): void {
    if (this.productForm.invalid) return;
    
    // We only send the subCategoryId to the backend
    const { typeId, categoryId, ...rawData } = this.productForm.value;

    if (this.isEditMode && this.currentProductId) {
      this.productService.updateProduct(this.currentProductId, rawData, this.selectedFile || undefined)
        .subscribe(() => this.handleSuccess('Updated Successfully'));
    } else {
      if (!this.selectedFile) return alert('Please select an image');
      this.productService.addProduct(rawData, this.selectedFile)
        .subscribe(() => this.handleSuccess('Created Successfully'));
    }
  }

  editProduct(product: any): void {
    this.isEditMode = true;
    this.showForm = true;
    this.currentProductId = product.id;

    // To set the dropdowns correctly on edit
    const sub = product.subCategory;
    const cat = sub?.category;
    const type = cat?.type;

    // Pre-populate filtered lists
    if(type) this.onTypeChange(type.id);
    if(cat) this.onCategoryChange(cat.id);

    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      typeId: type?.id || '',
      categoryId: cat?.id || '',
      subCategoryId: sub?.id || ''
    });
  }


onfilterTypeChange(typeId:any):void{
   this.filterValues.typeId=typeId;
   this.filterValues.categoryId='';
   this.filterValues.subCategoryId='';
   this.filteredFilterCategories = this.categories.filter(c => c.type?.id == typeId);
  this.filteredFilterSubCategories = [];

   
}


onFilterCategoryChange(catId: any): void {
  this.filterValues.categoryId = catId;
  this.filterValues.subCategoryId = '';
  this.filteredFilterSubCategories = this.subCategories.filter(s => s.category?.id == catId);
}


deleteProduct(id: number): void {
  this.productToDeleteId = id;
  this.showDeleteConfirm = true;
  document.body.style.overflow = 'hidden'; 
}

  private handleSuccess(msg: string): void {
    alert(msg);
    this.resetState();
    this.loadProducts();
  }

 

  get displayProducts()
  {
    return this.products.filter(p => {
    const matchesType = !this.filterValues.typeId || p.subCategory?.category?.type?.id == this.filterValues.typeId;
    const matchesCategory = !this.filterValues.categoryId || p.subCategory?.category?.id == this.filterValues.categoryId;
    const matchesSub = !this.filterValues.subCategoryId || p.subCategory?.id == this.filterValues.subCategoryId;
    const matchesSearch = !this.filterValues.searchQuery || p.name.toLowerCase().includes(this.filterValues.searchQuery.toLowerCase());
    
    return matchesType && matchesCategory && matchesSub && matchesSearch;
  });
  }

  clearFilters() {
  this.filterValues = { typeId: '', categoryId: '', subCategoryId: '', searchQuery: '' };
  this.filteredFilterCategories = [];
  this.filteredFilterSubCategories = [];
}



 resetState(): void {
  this.showForm = false; 
  this.isEditMode = false;
  this.currentProductId = null;
  this.selectedFile = null;
  this.productForm.reset();
}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      console.log('File selected:', file.name);
    }
  }


  confirmDelete(): void {
  if (this.productToDeleteId) {
    this.productService.deleteProduct(this.productToDeleteId).subscribe({
      next: () => {
        this.products = this.products.filter(p => p.id !== this.productToDeleteId);
        this.closeDeleteModal();
      },
      error: (error: any) => {
        alert(error.message); // You can replace this with a toast notification later
        this.closeDeleteModal();
      }
    });
  }
}

closeDeleteModal(): void {
  this.showDeleteConfirm = false;
  this.productToDeleteId = null;
  document.body.style.overflow = 'auto';
}

}
