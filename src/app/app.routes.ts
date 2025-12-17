import { Routes } from '@angular/router';
import { MessagesComponent } from './features/messages/messages/messages';
import { LoginComponent } from './features/login/login/login';
import { authGuard } from './core/guards/auth';

export const routes: Routes = [
  { path: '', component: MessagesComponent,  canActivate: [authGuard] },     // /
  { path: 'login', component: LoginComponent },   // /login
];
