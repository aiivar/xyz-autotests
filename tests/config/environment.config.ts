import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Environment configuration
 */
export const EnvironmentConfig = {
  baseUrl: process.env.BASE_URL || 'https://www.globalsqa.com/angularJs-protractor/BankingProject',
  environment: process.env.ENVIRONMENT || 'dev',
  headless: process.env.HEADLESS !== 'false',
  slowMo: parseInt(process.env.SLOW_MO || '0', 10),
  timeout: {
    navigation: 30000,
    action: 15000,
    assertion: 5000,
  },
  retries: {
    ci: 2,
    local: 0,
  },
  workers: {
    ci: 1,
    local: 4,
  },
};

/**
 * Get configuration for current environment
 */
export function getConfig() {
  return EnvironmentConfig;
}

