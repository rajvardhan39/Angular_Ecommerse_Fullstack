import { Component } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ResetPasswordRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent {
  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      code: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Mapping the form values to the interface
    const data: ResetPasswordRequest = {
      email: this.form.value.email!,
      code: this.form.value.code!,
      newPassword: this.form.value.newPassword!
    };

    this.auth.resetPassword(data).subscribe({
      next: (res) => {
       
        this.router.navigate(['/login']);
        alert("Password set successfully!!");
      },
      error: (err) => {
        alert("Reset Password failed...");
      }
    });
  }
}