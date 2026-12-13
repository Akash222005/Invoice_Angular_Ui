import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Category } from '../models/Category';
import { environment } from '../../environments/environment';
import { CategoryService } from './Category.service';
import { CategoryFilter } from '../models/Category-filter'

declare const describe: (
  description: string,
  specDefinitions: () => void,
) => void;

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/v1/Category`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('Should get all Categories', () => {
    const mockCategories: Category[] = [
      { id: 1, code: 'CAT001', name: 'Category 1', isActive: true },
      { id: 2, code: 'CAT002', name: 'Category 2', isActive: false },
    ];

    service.getAll().subscribe((response) => {
      expect(response.data).toEqual(mockCategories);
    });

    const req = httpMock.expectOne(`${apiUrl}/GetAll`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: mockCategories });
  });

  it('should get category by ID', () => {
    const mockCategory = {
      id: 1,
      code: 'CAT01',
      name: 'Electronics',
    } as Category;

    service.getById(1).subscribe((response) => {
      expect(response.data).toEqual(mockCategory);
    });

    const req = httpMock.expectOne(`${apiUrl}/GetById/1`);

    expect(req.request.method).toBe('GET');

    req.flush({
      success: true,
      data: mockCategory,
    });
  });

  it('should create a new category', () => {
    const newCategory = {
      code: 'CAT03',
      name: 'Stationery',
    } as Category;

    service.create(newCategory).subscribe((response) => {
      expect(response.data).toEqual(newCategory);
    });

    const req = httpMock.expectOne(`${apiUrl}/create`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newCategory);

    req.flush({
      success: true,
      data: newCategory,
    });
  });

  it('should update an existing category', () => {
    const updatedCategory = {
      code: 'CAT01',
      name: 'Updated Electronics',
    } as Category;

    service.update(1, updatedCategory).subscribe((response) => {
      expect(response).toBe(true)
    });

    const req = httpMock.expectOne(`${apiUrl}/update/1`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedCategory);

    req.flush(true);
  });

  it('should get paginated categories with filters', () => {
    const filter: CategoryFilter = {
      code: 'CAT',
      name: 'Electronics',
      pageNumber: 1,
      pageSize: 10,
    };

    const mockPagedResult = {
      data: [
        {
          id: 1,
          code: 'CAT01',
          name: 'Electronics',
          isActive: true,
        },
      ],
      totalRecords: 1,
    };

    service.getPagedCategories(filter).subscribe((response) => {
      expect(response.success).toBe(true);
      expect(response.data).toEqual(mockPagedResult);
    });

    const req = httpMock.expectOne(
      (request) => request.url === `${apiUrl}/GetAllPaged`,
    );

    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('code')).toBe('CAT');
    expect(req.request.params.get('name')).toBe('Electronics');
    expect(req.request.params.get('pageNumber')).toBe('1');
    expect(req.request.params.get('pageSize')).toBe('10');

    req.flush({
      success: true,
      data: mockPagedResult,
    });
  });

  it('should support empty category filters', () => {
    const filter = {
      code: '',
      name: '',
      pageNumber: 1,
      pageSize: 10,
    } as CategoryFilter;

    service.getPagedCategories(filter).subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === `${apiUrl}/GetAllPaged`,
    );

    expect(req.request.params.get('code')).toBe('');
    expect(req.request.params.get('name')).toBe('');

    req.flush({
      success: true,
      data: {
        items: [],
        totalCount: 0,
        pageNumber: 1,
        pageSize: 10,
      },
    });
  });
});
