import { Component, OnInit } from '@angular/core';
import { MetricsService } from '../../core/services/metrics.service';
import { DashboardMetrics, RevenueDataPoint } from '../../models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  metrics: DashboardMetrics | null = null;
  revenueHistory: RevenueDataPoint[] = [];
  loading = true;
  error: string | null = null;

  readonly kpiCards = [
    { key: 'mrr', label: 'Monthly Recurring Revenue', prefix: '$', divisor: 100 },
    { key: 'arr', label: 'Annual Recurring Revenue', prefix: '$', divisor: 100 },
    { key: 'activeSubscriptions', label: 'Active Subscriptions', prefix: '', divisor: 1 },
    { key: 'churnRate', label: 'Churn Rate', prefix: '', suffix: '%', divisor: 1 },
  ];

  constructor(private metricsService: MetricsService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.error = null;

    this.metricsService.getDashboardMetrics().subscribe({
      next: (res) => {
        this.metrics = res.data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load dashboard metrics.';
        console.error(err);
        this.loading = false;
      },
    });

    this.metricsService.getRevenueHistory(6).subscribe({
      next: (res) => (this.revenueHistory = res.data),
      error: (err) => console.error(err),
    });
  }

  formatCurrency(cents: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
      cents / 100,
    );
  }

  getMaxRevenue(): number {
    return Math.max(...this.revenueHistory.map((p) => p.revenue), 1);
  }

  getMetricValue(key: string): string {
    if (!this.metrics) return '—';
    const val = (this.metrics as Record<string, number>)[key] ?? 0;
    const card = this.kpiCards.find((c) => c.key === key);
    if (!card) return String(val);
    const formatted = card.divisor === 100 ? this.formatCurrency(val) : val.toFixed(card.key === 'churnRate' ? 2 : 0);
    return `${card.prefix ?? ''}${formatted}${card['suffix'] ?? ''}`;
  }
}
