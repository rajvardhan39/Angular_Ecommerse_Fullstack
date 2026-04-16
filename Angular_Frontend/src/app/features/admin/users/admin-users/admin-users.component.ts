import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '@core/services/admin.service';
import { User } from '@core/models/user.model'; 
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css'
})
export class AdminUsersComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  destroyRef=inject(DestroyRef);
  
  users: User[] = [];
  isLoading = false;
  processingUserId: number | null = null;

  constructor() {
    
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.adminService.getUsers()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (res: any) => {
          
          this.users = res.data || res;
          //debugger;
        },
        error: (err) => console.error('Failed to load users', err)
      });
  }

  toggleLock(user: User): void {
    if (!user.id) return;

    this.processingUserId = user.id;
   // debugger
    const request$ = user.isLocked 
      
      ? this.adminService.unlockUser(user.id) 
      : this.adminService.lockUser(user.id);

    request$
      .pipe(
        finalize(() => this.processingUserId = null)
      )
      .subscribe({
        next: () => {
         
          user.isLocked = !user.isLocked;
         
        },
        error: (err) => alert('Action failed: ' + err.message)
      });
  }

  trackByUserId(index: number, user: User): number {
    return user.id;
  }
}