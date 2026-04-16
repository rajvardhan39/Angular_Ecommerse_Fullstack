import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  form: FormGroup;
  isLoading = false;
 

  constructor(private fb: FormBuilder, private auth: AuthService,private router:Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.isLoading = true;
    this.auth.forgotPassword(this.form.value).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const otpValue = res.otp || res.code || res.message || JSON.stringify(res);
        alert("Your OTP is: " + otpValue);
        this.router.navigate(['/reset-password']);
         
        
        
        
      },
      error: (err) => {
        this.isLoading = false;
        console.error('CORS or Network Error:', err);
        if (err.status === 0) {
          alert("Network Error: Check if Backend is running and CORS is configured.");
        } else {
          alert(err.error?.message || "Failed to fetch OTP");
        }
      }
    });
  }
}