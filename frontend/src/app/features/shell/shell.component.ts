import { Component, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
})
export class ShellComponent {
  navGroups: NavGroup[] = [
    {
      title: 'Main',
      items: [
        { label: 'Dashboard', icon: 'grid', route: '/dashboard' },
      ],
    },
    {
      title: 'Management',
      items: [
        { label: 'Subscriptions', icon: 'repeat', route: '/subscriptions' },
        { label: 'Plans', icon: 'layers', route: '/plans' },
        { label: 'Users', icon: 'users', route: '/users' },
      ],
    },
  ];

  sidebarCollapsed = false;
  showUserMenu = false;

  constructor(public auth: AuthService, private router: Router, private elRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elRef.nativeElement.querySelector('.topbar__user-chip')?.contains(event.target)) {
      this.showUserMenu = false;
    }
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  get isDemoMode(): boolean {
    return true; // Demo data is always active while backend is not configured
  }

  get userInitials(): string {
    if (this.isDemoMode) return 'D';
    const email = this.auth.currentUser?.email ?? '';
    const name = this.auth.currentUser?.displayName ?? '';
    if (name) return name.charAt(0).toUpperCase();
    return email.charAt(0).toUpperCase();
  }

  get userEmail(): string {
    if (this.isDemoMode) return 'demo@metrics.app';
    return this.auth.currentUser?.email ?? '';
  }

  get userDisplayName(): string {
    if (this.isDemoMode) return 'Demo User';
    return this.auth.currentUser?.displayName || this.auth.currentUser?.email || '';
  }

  logout(): void {
    if (this.isDemoMode) {
      localStorage.removeItem('demoMode');
      this.router.navigate(['/auth/login']);
      return;
    }
    this.auth.logout().then(() => this.router.navigate(['/auth/login']));
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}
