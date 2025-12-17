import {
  Injectable,
  inject,
  signal,
  computed,
  EnvironmentInjector,
  runInInjectionContext,
} from '@angular/core';

import { Auth } from '@angular/fire/auth';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private injector = inject(EnvironmentInjector);

  // --- state ---
  private _user = signal<User | null>(null);

  // ✅ csak az app induláskor / refreshkor: “kiderült-e már?”
  private _initializing = signal(true);

  // ✅ gombnyomás műveletek futnak-e? (login/register/logout)
  private _busy = signal(false);

  private _error = signal<string | null>(null);

  // --- readonly kifelé ---
  user = this._user.asReadonly();
  initializing = this._initializing.asReadonly();
  busy = this._busy.asReadonly();
  error = this._error.asReadonly();

  isLoggedIn = computed(() => this._user() !== null);

  constructor() {
    onAuthStateChanged(this.auth, (u) => {
      this._user.set(u);
      this._initializing.set(false); // ✅ az első auth state után már “kész”
    });
  }

  // --- EMAIL + PASSWORD LOGIN ---
  async loginWithEmail(email: string, password: string): Promise<void> {
    this._busy.set(true);
    this._error.set(null);

    try {
      await runInInjectionContext(this.injector, async () => {
        await signInWithEmailAndPassword(this.auth, email, password);
      });
      // user-t az onAuthStateChanged frissíti
    } catch (e: any) {
      this._error.set(this.toMessage(e));
    } finally {
      this._busy.set(false);
    }
  }

  // --- EMAIL + PASSWORD REGISTER ---
  async registerWithEmail(email: string, password: string): Promise<void> {
    this._busy.set(true);
    this._error.set(null);

    try {
      await runInInjectionContext(this.injector, async () => {
        await createUserWithEmailAndPassword(this.auth, email, password);
      });
    } catch (e: any) {
      this._error.set(this.toMessage(e));
    } finally {
      this._busy.set(false);
    }
  }

  // --- GOOGLE LOGIN (popup) ---
  async loginWithGoogle(): Promise<void> {
    this._busy.set(true);
    this._error.set(null);

    try {
      await runInInjectionContext(this.injector, async () => {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(this.auth, provider);
      });
    } catch (e: any) {
      this._error.set(this.toMessage(e));
    } finally {
      this._busy.set(false);
    }
  }

  // --- LOGOUT ---
  async logout(): Promise<void> {
    this._busy.set(true);
    this._error.set(null);

    try {
      await runInInjectionContext(this.injector, async () => {
        await signOut(this.auth);
      });
    } catch (e: any) {
      this._error.set(this.toMessage(e));
    } finally {
      this._busy.set(false);
    }
  }

  // --- helper: Firebase error -> emberi üzenet ---
  private toMessage(e: any): string {
    const code = e?.code ?? '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Hibás email vagy jelszó.';
      case 'auth/email-already-in-use':
        return 'Ez az email cím már használatban van.';
      case 'auth/weak-password':
        return 'A jelszó túl gyenge (legalább 6 karakter).';
      case 'auth/popup-closed-by-user':
        return 'A Google bejelentkezési ablak be lett zárva.';
      default:
        return e?.message ?? 'Ismeretlen hiba történt.';
    }
  }
}
