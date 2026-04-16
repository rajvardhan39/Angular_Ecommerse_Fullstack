import { Routes } from "@angular/router";

export const ADMIN_ROUTES :Routes=[
    {path:'users',
        loadComponent:()=> import("./users/admin-users/admin-users.component")
        .then(m=>m.AdminUsersComponent)
    },

   {path:'products',
        loadComponent:()=> import("./admin-products/admin-products.component")
        .then(m=>m.AdminProductsComponent)
    },
     {path:'categories',
        loadComponent:()=> import("./admin-categories/admin-categories.component")
        .then(m=>m.AdminCategoriesComponent)
    },
    
     {path:'orders',
        loadComponent:()=> import("./admin-orders/admin-orders.component")
        .then(m=>m.AdminOrdersComponent)
    },
    
    {
      path:'stats',
      loadComponent:()=>import("./admin-dashboard/admin-dashboard.component")
      .then(m=>m.AdminDashboardComponent)
    }
]