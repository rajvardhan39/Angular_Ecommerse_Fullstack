import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserProfileService } from '@core/services/user-profile.service';
import { UserProfile } from '@core/models/UserProfile';

@Component({
  selector: 'app-userprofile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './userprofile.component.html',
  styleUrl: './userprofile.component.css'
})
export class UserprofileComponent implements OnInit {
  private profileService = inject(UserProfileService);

  user: UserProfile | null = null;
  loading: boolean = true;
  updateData = { name: '', password: '' };

  ngOnInit(): void {
    this.fetchProfile();
  }

  fetchProfile() {
    this.loading = true;
    this.profileService.getUserProfile().subscribe({
      next: (res: UserProfile) => {
        this.user = res;
        this.updateData.name = res.name;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load profile', err);
        this.loading = false;
      }
    });
  }

  onUpdate() {
    const payload: { name: string; password?: string } = { name: this.updateData.name };
    if (this.updateData.password) payload.password = this.updateData.password;

    this.profileService.updateUserProfile(payload).subscribe({
      next: () => {
        alert('Profile updated successfully!');
        this.updateData.password = '';
        this.fetchProfile();
      },
      error: (err) => alert('Update failed')
    });
  }
}