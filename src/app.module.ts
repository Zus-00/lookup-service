import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { CreditDataModule } from './credit-data/credit-data.module';

@Module({
  imports: [CreditDataModule],
  controllers: [AppController],
})
export class AppModule {}