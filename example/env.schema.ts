import { defineEnv, field } from '../dist/index';

export const envSchema = defineEnv({
  // Application
  PORT: field({
    type: 'number',
    default: 3000,
    description: 'Server port',
  }),
  NODE_ENV: field({
    type: 'string',
    default: 'development',
    description: 'Node environment',
  }),

  // Database
  DATABASE_URL: 'string',

  // Security
  JWT_SECRET: 'string',
  DEBUG: field({
    type: 'boolean',
    default: false,
    description: 'Enable debug mode',
  }),
});
