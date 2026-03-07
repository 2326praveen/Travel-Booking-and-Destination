import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { User, isUser } from '../models';
import usersData from '../../assets/data/users.json';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly users: User[];

  constructor() {
    const data = usersData as unknown[];
    if (!Array.isArray(data) || !data.every(isUser)) {
      console.error('Invalid users data');
      this.users = [];
    } else {
      this.users = data;
    }
  }

  getUsers(): Observable<readonly User[]> {
    return of(this.users);
  }

  getUserById(id: number): Observable<User | null> {
    if (id < 1) {
      return throwError(() => new Error('Invalid user ID'));
    }
    const user = this.users.find(u => u.id === id);
    return of(user ?? null);
  }

  getCurrentUser(): Observable<User> {
    // Mock: return the first user as the logged-in user
    const user = this.users[0];
    if (!user) {
      return throwError(() => new Error('No users found'));
    }
    return of(user);
  }
}
