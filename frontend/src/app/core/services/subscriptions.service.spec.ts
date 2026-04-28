import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SubscriptionsService } from './subscriptions.service';
import { environment } from '../../../environments/environment';

describe('SubscriptionsService', () => {
  let service: SubscriptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SubscriptionsService],
    });
    service = TestBed.inject(SubscriptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => expect(service).toBeTruthy());

  it('should call getAll with correct URL and params', () => {
    service.getAll(1, 20).subscribe();
    const req = httpMock.expectOne((r) =>
      r.url === `${environment.apiUrl}/subscriptions` &&
      r.params.get('page') === '1' &&
      r.params.get('pageSize') === '20',
    );
    expect(req.request.method).toBe('GET');
    req.flush({ data: [], total: 0, page: 1, pageSize: 20, totalPages: 0 });
  });

  it('should call updateStatus with PATCH', () => {
    const id = 'test-uuid';
    service.updateStatus(id, 'canceled', true).subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}/subscriptions/${id}/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'canceled', cancelAtPeriodEnd: true });
    req.flush({ data: {} });
  });
});
