import { Test, TestingModule } from '@nestjs/testing';
import { ExternalApiService } from './external-api.service';
import { HttpService } from '@nestjs/axios';
import { NotFoundException } from '@nestjs/common';
import { of, throwError } from 'rxjs';

describe('ExternalApiService', () => {
  let service: ExternalApiService;
  let httpService: HttpService;

  const mockHttpService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExternalApiService,
        { provide: HttpService, useValue: mockHttpService },
      ],
    }).compile();

    service = module.get<ExternalApiService>(ExternalApiService);
    httpService = module.get<HttpService>(HttpService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should aggregate credit data from all three APIs', async () => {
    mockHttpService.get
      .mockReturnValueOnce(of({ data: { first_name: 'Emma', last_name: 'Gautrey', address: '09 Westend Terrace' } }))
      .mockReturnValueOnce(of({ data: { balance_of_debt: 11585, complaints: true } }))
      .mockReturnValueOnce(of({ data: { assessed_income: 60668 } }));

    const result = await service.fetchCreditData('424-11-9327');

    expect(result).toEqual({
      first_name: 'Emma',
      last_name: 'Gautrey',
      address: '09 Westend Terrace',
      assessed_income: 60668,
      balance_of_debt: 11585,
      complaints: true,
    });
    expect(mockHttpService.get).toHaveBeenCalledTimes(3);
  });

  it('should throw NotFoundException when SSN does not exist', async () => {
    mockHttpService.get.mockReturnValue(
      throwError(() => ({ response: { status: 404 } }))
    );

    await expect(service.fetchCreditData('000-00-0000')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should call the correct external API URLs', async () => {
    mockHttpService.get
      .mockReturnValueOnce(of({ data: { first_name: 'Emma', last_name: 'Gautrey', address: '09 Westend Terrace' } }))
      .mockReturnValueOnce(of({ data: { balance_of_debt: 11585, complaints: true } }))
      .mockReturnValueOnce(of({ data: { assessed_income: 60668 } }));

    await service.fetchCreditData('424-11-9327');

    expect(mockHttpService.get).toHaveBeenCalledWith(
      'https://coding-test-api.alvalabs.io/api/credit-data/personal-details/424-11-9327'
    );
    expect(mockHttpService.get).toHaveBeenCalledWith(
      'https://coding-test-api.alvalabs.io/api/credit-data/debt/424-11-9327'
    );
    expect(mockHttpService.get).toHaveBeenCalledWith(
      'https://coding-test-api.alvalabs.io/api/credit-data/assessed-income/424-11-9327'
    );
  });
});