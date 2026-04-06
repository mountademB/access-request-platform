import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { AccessRequestsListComponent } from './features/access-requests/access-requests-list.component';
import { AccessRequestDetailComponent } from './features/access-requests/access-request-detail.component';
import { NewRequestComponent } from './features/access-requests/new-request.component';
import { LoginComponent } from './features/auth/login.component';
import { NotificationsComponent } from './features/auth/notifications.component';
import { UsersListComponent } from './features/users/users-list.component';
import { UserDetailComponent } from './features/users/user-detail.component';
import { RolesListComponent } from './features/roles/roles-list.component';
import { RoleDetailComponent } from './features/roles/role-detail.component';
import { PermissionsListComponent } from './features/permissions/permissions-list.component';
import { PermissionDetailComponent } from './features/permissions/permission-detail.component';
import { authGuard } from './features/auth/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'access-requests', component: AccessRequestsListComponent },
      { path: 'access-requests/new', component: NewRequestComponent },
      { path: 'access-requests/:id', component: AccessRequestDetailComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'users', component: UsersListComponent },
      { path: 'users/:id', component: UserDetailComponent },
      { path: 'roles', component: RolesListComponent },
      { path: 'roles/:id', component: RoleDetailComponent },
      { path: 'permissions', component: PermissionsListComponent },
      { path: 'permissions/:id', component: PermissionDetailComponent }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
