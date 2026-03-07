import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  user = {
    username: '',
    email: '',
    password: ''
  };

  hidePassword = true;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  get passwordStrength(): number {
    const pw = this.user.password;
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  }

  get strengthLabel(): string {
    switch (this.passwordStrength) {
      case 0: return '';
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Strong';
      case 5: return 'Excellent';
      default: return '';
    }
  }

  get strengthColor(): string {
    switch (this.passwordStrength) {
      case 1: return '#f44336';
      case 2: return '#ff9800';
      case 3: return '#ffc107';
      case 4: return '#4caf50';
      case 5: return '#2e7d32';
      default: return '#e0e0e0';
    }
  }

  onSubmit(): void {
    localStorage.setItem('authToken', 'mock-jwt-token-' + Date.now());
    localStorage.setItem('userName', this.user.username);

    this.snackBar.open('Registration successful! Welcome ' + this.user.username, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top'
    });

    this.router.navigate(['/dashboard']);
  }
}
