import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { MetricsService } from '../../core/services/metrics.service';
import { of, throwError } from 'rxjs';
import { DashboardMetrics } from '../../models';
import { CommonModule } from '@angular/common';

const mockMetrics: DashboardMetrics = {
  mrr: 299900,
  arr: 3598800,
  totalSubscriptions: 150,
  activeSubscriptions: 130,
  churnRate: 2.5,
  trialConversionRate: 65,
  averageRevenuePerUser: 2307,
  newSubscriptionsThisMonth: 12,
  canceledThisMonth: 3,
};

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let metricsServiceSpy: jasmine.SpyObj<MetricsService>;

  beforeEach(async () => {
    metricsServiceSpy = jasmine.createSpyObj('MetricsService', [
      'getDashboardMetrics',
      'getRevenueHistory',
    ]);
    metricsServiceSpy.getDashboardMetrics.and.returnValue(of({ data: mockMetrics }));
    metricsServiceSpy.getRevenueHistory.and.returnValue(of({ data: [] }));

    await TestBed.configureTestingModule({
      declarations: [DashboardComponent],
      imports: [CommonModule],
      providers: [{ provide: MetricsService, useValue: metricsServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load metrics on init', () => {
    expect(metricsServiceSpy.getDashboardMetrics).toHaveBeenCalledTimes(1);
    expect(component.metrics).toEqual(mockMetrics);
    expect(component.loading).toBeFalse();
  });

  it('should set error on metrics failure', () => {
    metricsServiceSpy.getDashboardMetrics.and.returnValue(
      throwError(() => new Error('Network error')),
    );
    component.loadData();
    expect(component.error).toBeTruthy();
    expect(component.loading).toBeFalse();
  });

  it('should format MRR currency correctly', () => {
    component.metrics = mockMetrics;
    const result = component.getMetricValue('mrr');
    expect(result).toContain('$');
  });

  it('should calculate max revenue for chart', () => {
    component.revenueHistory = [
      { date: '2024-01', revenue: 1000, subscriptions: 5 },
      { date: '2024-02', revenue: 3000, subscriptions: 10 },
    ];
    expect(component.getMaxRevenue()).toBe(3000);
  });
});
