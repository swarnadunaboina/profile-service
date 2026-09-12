import { Module } from '@nestjs/common';
import { ProfileController } from './controllers/profile.controller';
import { ProfileService } from './services/profile.service';
import { RedisApiClient } from './redis/redis-api.client';

@Module({
  imports: [],
  controllers: [ProfileController],
  providers: [ProfileService, RedisApiClient],
})
export class ProfileModule {}
