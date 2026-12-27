import { Module } from '@nestjs/common';
import { ProfileController } from './controllers/profile.controller';
import { ProfileService } from './services/profile.service';
import { RedisApiClient } from './redis/redis-api.client';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './models/user.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
  controllers: [ProfileController],
  providers: [ProfileService, RedisApiClient],
})
export class ProfileModule {}
