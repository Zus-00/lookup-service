import { Controller, Get, Param, HttpCode } from '@nestjs/common';
import { CreditDataService } from './credit-data.service';

@Controller()
export class CreditDataController {
  constructor(private readonly creditDataService: CreditDataService) {}

  // Main endpoint — takes an SSN as a URL param and returns aggregated credit data
  // 404 is handled automatically by NestJS when CreditDataService throws NotFoundException
  @Get('credit-data/:ssn')
  @HttpCode(200)
  async getCreditData(@Param('ssn') ssn: string) {
    return this.creditDataService.getCreditData(ssn);
  }
}