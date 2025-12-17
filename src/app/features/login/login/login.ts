import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  // signals
  busy = this.auth.busy;
  error = this.auth.error;
  isLoggedIn = this.auth.isLoggedIn;

  // form
  email = '';
  password = '';
  password2 = ''; // csak regisztrációnál

  mode: Mode = 'login';

  constructor() {
    effect(() => {
      if (this.isLoggedIn()) {
        this.router.navigateByUrl('/');
      }
    });
  }

  toggleMode() {
    this.mode = this.mode === 'login' ? 'register' : 'login';
    this.password = '';
    this.password2 = '';
  }

  async submit() {
    const email = this.email.trim();
    const pw = this.password;

    if (this.mode === 'register') {
      if (pw !== this.password2) {
        // egyszerű kliens oldali ellenőrzés
        // (az error signalba is tehetjük, de most maradjon helyben)
        alert('A két jelszó nem egyezik.');
        return;
      }
      await this.auth.registerWithEmail(email, pw);
    } else {
      await this.auth.loginWithEmail(email, pw);
    }
  }

  async loginGoogle() {
    await this.auth.loginWithGoogle();
  }
}
