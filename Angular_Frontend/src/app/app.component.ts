import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,NavbarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent  implements OnInit{
  title = 'ECOMMERCE-FRONTEND';
  auth=inject(AuthService);
  ngOnInit(): void {
     this.auth.getMe().subscribe({
      next:(res:any)=>{
          this.auth.setUser(res.data);
      },

      error:()=>{
        console.log("Not logged in");
      }
     })
  }
}
