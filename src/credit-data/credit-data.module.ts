import { Module } from '@nestjs/common';
import { CreditDataController } from './credit-data.controller';
import { CreditDataService } from './credit-data.service';
import { ExternalApiModule } from '../external-api/external-api.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [ExternalApiModule, DatabaseModule],
  controllers: [CreditDataController],
  providers: [CreditDataService],
})
export class CreditDataModule {}