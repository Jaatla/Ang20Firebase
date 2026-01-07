import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [CommonModule, NgbCollapseModule, RouterLink],
  templateUrl: './nav.html',
})
export class NavComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  // Auth signals
  user = this.auth.user;
  isLoggedIn = this.auth.isLoggedIn;
  initializing = this.auth.initializing;
  busy = this.auth.busy;

   isAdmin = this.auth.isAdmin;

  collapsed = true;

  constructor() {
    effect(() => {
      if (!this.initializing() && !this.isLoggedIn()) {
        this.router.navigateByUrl('/login');
      }
    });
  }

  async logout() {
    this.collapsed = true;
    await this.auth.logout();
    // redirectet az effect intézi
  }
}
