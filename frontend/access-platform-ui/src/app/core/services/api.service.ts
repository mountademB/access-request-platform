import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DashboardSummary } from '../../shared/models/dashboard-summary.model';
import { AccessRequest } from '../../shared/models/access-request.model';
import { RequestApproval } from '../../shared/models/request-approval.model';
import { AuditLog } from '../../shared/models/audit-log.model';
import { User } from '../../shared/models/user.model';
import { Notification } from '../../shared/models/notification.model';
import { UserRoleResponse } from '../../shared/models/user-role.model';
import { Role } from '../../shared/models/role.model';
import { Permission } from '../../shared/models/permission.model';
import { RolePermissionResponse } from '../../shared/models/role-permission.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = '/api';

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard/summary`);
  }

  getAccessRequests(): Observable<AccessRequest[]> {
    return this.http.get<AccessRequest[]>(`${this.baseUrl}/access-requests`);
  }

  getMyRequests(): Observable<AccessRequest[]> {
    return this.http.get<AccessRequest[]>(`${this.baseUrl}/access-requests/my-requests`);
  }

  getPendingApprovals(): Observable<AccessRequest[]> {
    return this.http.get<AccessRequest[]>(`${this.baseUrl}/access-requests/pending-approvals`);
  }

  getAccessRequestById(id: number): Observable<AccessRequest> {
    return this.http.get<AccessRequest>(`${this.baseUrl}/access-requests/${id}`);
  }

  getApprovalsByRequestId(id: number): Observable<RequestApproval[]> {
    return this.http.get<RequestApproval[]>(`${this.baseUrl}/access-requests/${id}/approvals`);
  }

  getAuditLogsByRequestId(id: number): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(`${this.baseUrl}/audit-logs/entity/AccessRequest/${id}`);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/users`);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/${id}`);
  }

  updateUser(id: number, payload: {
    firstName: string;
    lastName: string;
    department: string | null;
    managerId: number | null;
    status: string;
  }): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}`, payload);
  }

  activateUser(id: number): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}/activate`, {});
  }

  deactivateUser(id: number): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}/deactivate`, {});
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/roles`);
  }

  getRoleById(id: number): Observable<Role> {
    return this.http.get<Role>(`${this.baseUrl}/roles/${id}`);
  }

  getPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(`${this.baseUrl}/permissions`);
  }

  getPermissionById(id: number): Observable<Permission> {
    return this.http.get<Permission>(`${this.baseUrl}/permissions/${id}`);
  }

  getRolePermissions(roleId: number): Observable<RolePermissionResponse[]> {
    return this.http.get<RolePermissionResponse[]>(`${this.baseUrl}/roles/${roleId}/permissions`);
  }

  assignRolePermission(roleId: number, permissionId: number): Observable<RolePermissionResponse> {
    return this.http.post<RolePermissionResponse>(`${this.baseUrl}/roles/${roleId}/permissions`, { permissionId });
  }

  removeRolePermission(roleId: number, permissionId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/roles/${roleId}/permissions/${permissionId}`);
  }

  getUserRoles(userId: number): Observable<UserRoleResponse[]> {
    return this.http.get<UserRoleResponse[]>(`${this.baseUrl}/users/${userId}/roles`);
  }

  assignUserRole(userId: number, roleId: number): Observable<UserRoleResponse> {
    return this.http.post<UserRoleResponse>(`${this.baseUrl}/users/${userId}/roles`, { roleId });
  }

  removeUserRole(userId: number, roleId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${userId}/roles/${roleId}`);
  }

  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.baseUrl}/notifications`);
  }

  markNotificationRead(id: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.baseUrl}/notifications/${id}/read`, {});
  }

  createRequest(payload: {
    requestedForUserId: number;
    resourceType: string;
    resourceName: string;
    requestedRoleId: number | null;
    justification: string;
    businessNeed: string;
  }): Observable<AccessRequest> {
    return this.http.post<AccessRequest>(`${this.baseUrl}/access-requests`, payload);
  }

  approveRequest(id: number, comments: string): Observable<AccessRequest> {
    return this.http.put<AccessRequest>(`${this.baseUrl}/access-requests/${id}/approve`, { comments });
  }

  rejectRequest(id: number, comments: string): Observable<AccessRequest> {
    return this.http.put<AccessRequest>(`${this.baseUrl}/access-requests/${id}/reject`, { comments });
  }

  cancelRequest(id: number, comments: string): Observable<AccessRequest> {
    return this.http.put<AccessRequest>(`${this.baseUrl}/access-requests/${id}/cancel`, { comments });
  }

  revokeRequest(id: number, comments: string): Observable<AccessRequest> {
    return this.http.put<AccessRequest>(`${this.baseUrl}/access-requests/${id}/revoke`, { comments });
  }
}
