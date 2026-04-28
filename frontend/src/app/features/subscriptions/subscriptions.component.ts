import { Component, OnInit } from '@angular/core';
import { SubscriptionsService } from '../../core/services/subscriptions.service';
import { Subscription } from '../../models';

@Component({
  selector: 'app-subscriptions',
  templateUrl: './subscriptions.component.html',
  styleUrls: ['./subscriptions.component.scss'],
})
export class SubscriptionsComponent implements OnInit {
  subscriptions: Subscription[] = [];
  total = 0;
  page = 1;
  pageSize = 20;
  loading = true;
  error: string | null = null;

  readonly statusColors: Record<string, string> = {
    active: 'success',
    trialing: 'info',
    past_due: 'warning',
    canceled: 'danger',
    paused: 'neutral',
  };

  constructor(private subscriptionsService: SubscriptionsService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.subscriptionsService.getAll(this.page, this.pageSize).subscribe({
      next: (res) => {
        this.subscriptions = res.data;
        this.total = res.total;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load subscriptions.';
        this.loading = false;
      },
    });
  }

  get totalPages(): number {
    return Math.ceil(this.total / this.pageSize);
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
    this.load();
  }

  cancelSubscription(id: string): void {
    if (!confirm('Cancel this subscription?')) return;
    this.subscriptionsService.updateStatus(id, 'canceled', true).subscribe({
      next: () => this.load(),
      error: () => alert('Failed to cancel subscription'),
    });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  }
}
