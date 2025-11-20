const { loadEnv, defineEnv, field } = require('../dist/index');

// Define schema inline since we can't require TS files
const envSchema = defineEnv({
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
  DATABASE_URL: 'string',
  JWT_SECRET: 'string',
  DEBUG: field({
    type: 'boolean',
    default: false,
    description: 'Enable debug mode',
  }),
});

console.log('🚀 Testing envx...\n');

try {
  const env = loadEnv(envSchema, {
    envPath: 'example/.env',
    generateTypes: false,
    silent: false,
  });

  console.log('✅ Environment loaded successfully!\n');
  console.log('Port:', env.PORT, '(type:', typeof env.PORT, ')');
  console.log('Node Env:', env.NODE_ENV, '(type:', typeof env.NODE_ENV, ')');
  console.log('Database URL:', env.DATABASE_URL, '(type:', typeof env.DATABASE_URL, ')');
  console.log('JWT Secret:', env.JWT_SECRET.slice(0, 5) + '***', '(type:', typeof env.JWT_SECRET, ')');
  console.log('Debug:', env.DEBUG, '(type:', typeof env.DEBUG, ')');
  console.log('\n✨ All types are correct!');
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
