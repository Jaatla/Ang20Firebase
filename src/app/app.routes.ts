import { Routes } from '@angular/router';
import { MessagesComponent } from './features/messages/messages/messages';
import { LoginComponent } from './features/login/login/login';
import { authGuard } from './core/guards/auth';
import { AdminUsersComponent } from './features/admin-users-component/admin-users-component';
import { superadminGuard } from './core/guards/superadmin-guard';

export const routes: Routes = [
  { path: '', component: MessagesComponent,  canActivate: [authGuard] },     // /
  { path: 'login', component: LoginComponent },   // /login
  { path: 'users', component: AdminUsersComponent, canActivate: [superadminGuard] },   // /login
];
