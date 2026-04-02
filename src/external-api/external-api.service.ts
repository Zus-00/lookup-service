import { Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

const BASE_URL = 'https://coding-test-api.alvalabs.io';

@Injectable()
export class ExternalApiService {
  constructor(private readonly httpService: HttpService) {}

  async fetchCreditData(ssn: string) {
    try {
      // Fetch all 3 endpoints at the same time instead of one by one
      // no reason to wait for personal details before asking for debt data
      const [personalDetails, debt, income] = await Promise.all([
        firstValueFrom(
          this.httpService.get(`${BASE_URL}/api/credit-data/personal-details/${ssn}`)
        ),
        firstValueFrom(
          this.httpService.get(`${BASE_URL}/api/credit-data/debt/${ssn}`)
        ),
        firstValueFrom(
          this.httpService.get(`${BASE_URL}/api/credit-data/assessed-income/${ssn}`)
        ),
      ]);

      // Merge the 3 responses into the shape the lookup service expects
      return {
        first_name: personalDetails.data.first_name,
        last_name: personalDetails.data.last_name,
        address: personalDetails.data.address,
        assessed_income: income.data.assessed_income,
        balance_of_debt: debt.data.balance_of_debt,
        complaints: debt.data.complaints,
      };
    } catch (error) {
      // If any of the 3 calls returns 404, the SSN doesn't exist
      // bubble it up as a NestJS NotFoundException so the controller returns 404
      if (error.response?.status === 404) {
        throw new NotFoundException(`Credit data not found for SSN: ${ssn}`);
      }
      throw error;
    }
  }
}