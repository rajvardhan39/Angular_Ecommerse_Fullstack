import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/auth.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule,RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
  if (this.form.invalid) return;

  const data: LoginRequest = {
    email: this.form.value.email!,
    password: this.form.value.password!
  };

  this.auth.login(data).subscribe({
    next: (res: any) => {
      
      const role = res.data.role;
       debugger;

      let targetRoute = '/products'; 
      
      if (role === 'ADMIN') {
        targetRoute = '/admin/stats';
      }

     
      this.router.navigate([targetRoute]).then(() => {
      
        window.location.reload(); 
      });
    },
    error: (err) => {
      alert(err.error?.message || 'Login failed');
    }
  });
}
}