import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
})
export class ShellComponent {
  navItems = [
    { label: 'Dashboard', icon: '📊', route: '/dashboard' },
    { label: 'Subscriptions', icon: '🔄', route: '/subscriptions' },
    { label: 'Plans', icon: '💼', route: '/plans' },
    { label: 'Users', icon: '👥', route: '/users' },
  ];

  sidebarCollapsed = false;

  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout().then(() => this.router.navigate(['/auth/login']));
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}
