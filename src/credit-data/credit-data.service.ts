import { Injectable } from '@nestjs/common';
import { ExternalApiService } from '../external-api/external-api.service';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class CreditDataService {
  constructor(
    private readonly externalApiService: ExternalApiService,
    private readonly databaseService: DatabaseService,
  ) {}

  async getCreditData(ssn: string) {
    // Check the cache first — no need to hit the external API
    // if we've already fetched this SSN before
    const cached = this.databaseService.findBySsn(ssn);
    if (cached) return cached;

    // Not in cache, go fetch it from the external APIs
    // this will throw a NotFoundException if the SSN doesn't exist
    const data = await this.externalApiService.fetchCreditData(ssn);

    // Store it so the next request for this SSN is served from DB
    this.databaseService.insert(ssn, data);

    return data;
  }
}