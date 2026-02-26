import * as apiConfig from './default.json';

export default () => {
  const config = {
    endPoints: {
      mongodbApi: process.env.MONGODB_SERVICE_URL || apiConfig.mongodbApi.url,
    },
  };
  return config;
};
