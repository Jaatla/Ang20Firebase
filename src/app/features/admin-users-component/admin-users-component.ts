import { Component, inject, OnInit } from '@angular/core';
import { ApiUser, AuthAdminService } from '../../shared/services/auth-admin-service';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-admin-users-component',
  imports: [JsonPipe],
  templateUrl: './admin-users-component.html',
  styleUrl: './admin-users-component.css',
})
export class AdminUsersComponent implements OnInit {
  readonly svc = inject(AuthAdminService);

  ngOnInit() {this.reload(); }

   reload() { this.svc.loadUsers(); }

  roleLabel(u: ApiUser): 'superadmin' | 'admin' | 'user' {
    const c = u.claims ?? {};
    if (c['superadmin'] === true) return 'superadmin';
    if (c['admin'] === true) return 'admin';
    return 'user';
  }

  setAdmin(uid: string) {
    // ha admin lesz, superadmin legyen false (nehogy mindkettő true legyen)
    this.svc.setCustomClaims(uid, { admin: true, superadmin: false });
  }

  setSuperAdmin(uid: string) {
    this.svc.setCustomClaims(uid, { admin: true, superadmin: true });
  }

  clearRoles(uid: string) {
    this.svc.setCustomClaims(uid, { admin: false, superadmin: false });
  }
  makeAdmin(uid: string) { this.svc.grantAdmin(uid);}

}
