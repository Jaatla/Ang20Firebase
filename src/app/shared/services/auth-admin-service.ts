import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Auth } from '@angular/fire/auth';

export type CustomClaims = Record<string, any>;
export interface ApiUser {
  uid: string;
  email?: string;
  displayName?: string;
  claims?: CustomClaims;
}

@Injectable({
  providedIn: 'root',
})
export class AuthAdminService {
   private http = inject(HttpClient);

  // AngularFire Auth (ha nem ezt használod, lásd lentebb a megjegyzést)
  private auth = inject(Auth);

  // ✅ Állapot: signals
  readonly users = signal<ApiUser[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // 🔧 Ide írd a saját Function URL-edet (ugyanaz, amit a CLI kiírt)
  private readonly baseUrl = 'https://us-central1-valami-b0760.cloudfunctions.net/api';

  // --- Public API ---

  roleLabel(user: ApiUser): 'superadmin' | 'admin' | 'user' {
  const c = user.claims ?? {};
  if (c['superadmin'] === true) return 'superadmin';
  if (c['admin'] === true) return 'admin';
  return 'user';
}

isAdmin(user: ApiUser): boolean {
  return user.claims?.['admin'] === true || user.claims?.['superadmin'] === true;
}

isSuperAdmin(user: ApiUser): boolean {
  return user.claims?.['superadmin'] === true;
}

  /** Felhasználók betöltése (GET /users) */
  async loadUsers(): Promise<ApiUser[]> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const headers = await this.authHeaders();
      const data = await firstValueFrom(
        this.http.get<ApiUser[]>(`${this.baseUrl}/users`, { headers })
      );

      this.users.set(data ?? []);
      return this.users();
    } catch (e) {
      this.handleError(e);
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  /** Egy user claim-jeinek lekérése (GET /users/:uid/claims) */
  async getUserClaims(uid: string): Promise<CustomClaims> {
    this.error.set(null);

    try {
      const headers = await this.authHeaders();
      const claims = await firstValueFrom(
        this.http.get<CustomClaims>(`${this.baseUrl}/users/${encodeURIComponent(uid)}/claims`, { headers })
      );
      return claims ?? {};
    } catch (e) {
      this.handleError(e);
      throw e;
    }
  }

  /** Claim beállítás (POST /setCustomClaims) */
  async setCustomClaims(uid: string, claims: CustomClaims): Promise<void> {
    this.error.set(null);

    try {
      const headers = await this.authHeaders();
      await firstValueFrom(
        this.http.post(`${this.baseUrl}/setCustomClaims`, { uid, claims }, { headers })
      );

      // opcionális: ha van users lista, frissítsük lokálisan
      const current = this.users();
      const idx = current.findIndex(u => u.uid === uid);
      if (idx >= 0) {
        const updated = [...current];
        updated[idx] = { ...updated[idx], claims };
        this.users.set(updated);
      }
    } catch (e) {
      this.handleError(e);
      throw e;
    }
  }

  /** Kényelmi: egy userre ráadni admin jogot */
  grantAdmin(uid: string) {
    return this.setCustomClaims(uid, { admin: true });
  }

  /** Kényelmi: admin jog elvétele */
  revokeAdmin(uid: string) {
    return this.setCustomClaims(uid, { admin: false });
  }

  // --- Internals ---

  private async authHeaders(): Promise<HttpHeaders> {
    // Firebase ID token a jelenlegi usertől
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('Nincs bejelentkezett felhasználó (auth.currentUser = null).');
    }

    const token = await user.getIdToken(); // friss token, ha kell
    return new HttpHeaders({
      Authorization: `${token}`,
      'Content-Type': 'application/json',
    });
  }

  private handleError(e: unknown) {
    let msg = 'Ismeretlen hiba';

    if (e instanceof HttpErrorResponse) {
      // Backend status alapú üzenetek
      if (e.status === 0) msg = 'Hálózati/CORS hiba vagy a Functions nem elérhető.';
      else if (e.status === 401) msg = '401: Nincs/hibás token (nem vagy belépve vagy lejárt).';
      else if (e.status === 403) msg = '403: Nincs jogosultság (admin kell?).';
      else msg = `${e.status}: ${typeof e.error === 'string' ? e.error : 'Szerver hiba'}`;
    } else if (e instanceof Error) {
      msg = e.message;
    }

    this.error.set(msg);
    console.error('[FunctionsUserService]', e);
  }
}
