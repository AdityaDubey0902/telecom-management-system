import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  public apiService = inject(ApiService);
  private router = inject(Router);

  isLoggedIn(): boolean {
    return this.apiService.isLoggedIn();
  }

  getUserName(): string {
    const user = this.apiService.getCurrentUser();
    return user ? `${user.firstName} ${user.lastName}` : 'Guest';
  }

  logout(): void {
    this.apiService.logout();
    this.router.navigate(['/login']);
  }
}
