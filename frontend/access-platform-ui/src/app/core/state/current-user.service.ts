import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface DemoUser {
  id: number;
  label: string;
  role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN';
}

@Injectable({
  providedIn: 'root'
})
export class CurrentUserService {
  private readonly demoUsers: DemoUser[] = [
    { id: 3, label: 'Alice Employee', role: 'EMPLOYEE' },
    { id: 1, label: 'Karim Manager', role: 'MANAGER' },
    { id: 2, label: 'Sofia Admin', role: 'ADMIN' }
  ];

  private readonly currentUserSubject = new BehaviorSubject<DemoUser>(this.demoUsers[0]);

  currentUser$ = this.currentUserSubject.asObservable();

  getUsers(): DemoUser[] {
    return this.demoUsers;
  }

  getCurrentUser(): DemoUser {
    return this.currentUserSubject.value;
  }

  setCurrentUserById(id: number): void {
    const found = this.demoUsers.find(u => u.id === id);
    if (found) {
      this.currentUserSubject.next(found);
    }
  }
}
