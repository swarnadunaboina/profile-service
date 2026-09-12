import * as apiConfig from './default.json';

export default () => {
  const config = {
    endPoints: {
      mongodbApi: process.env.MONGODB_SERVICE_URL || apiConfig.mongodbApi.url,
      redisServiceApi: process.env.REDIS_SERVICE_URL || apiConfig.redisServiceApi.url,
    },
  };
  return config;
};
