# envx

<p align="center">
  <img src="https://img.shields.io/npm/v/@thewoowon/envx" alt="npm version">
  <img src="https://img.shields.io/npm/dm/@thewoowon/envx" alt="npm downloads">
  <img src="https://img.shields.io/github/license/thewoowon/envx" alt="license">
  <img src="https://img.shields.io/badge/TypeScript-5.3-blue" alt="TypeScript">
</p>

> **Environment Variable Standard Engine**
> Type-safe env management with validation, encryption, and auto-generation

## ✨ Features

- 🔒 **Type Safety** - Full TypeScript support with automatic type inference
- ✅ **Validation** - Schema-based validation with detailed error messages
- 🔐 **Encryption** - AES-256-GCM encryption for secure env files
- 📝 **Auto-Generation** - Automatically generate TypeScript type definitions
- 🎯 **Zero Dependencies** (runtime) - Lightweight and fast
- 🚀 **CLI Tools** - Rich command-line interface for all operations
- 🔧 **Flexible** - Works with any Node.js project

## 🚀 Quick Start

### Installation

```bash
npm install @thewoowon/envx
# or
yarn add @thewoowon/envx
# or
pnpm add @thewoowon/envx
```

### Initialize

```bash
npx envx init
```

This creates:
- `.env.example` - Example environment file
- `env.schema.ts` - Schema definition file
- `env.example.ts` - Usage example
- Updates `.gitignore`

### Define Your Schema

```typescript
// env.schema.ts
import { defineEnv, field } from '@thewoowon/envx';

export const envSchema = defineEnv({
  // Simple types
  PORT: 'number',
  DATABASE_URL: 'string',
  ENABLE_CACHE: 'boolean',

  // With configuration
  NODE_ENV: field({
    type: 'string',
    default: 'development',
    description: 'Node environment',
  }),

  // Optional fields
  API_KEY: field({
    type: 'string',
    required: false,
    description: 'Optional API key',
  }),
});
```

### Load and Validate

```typescript
import { loadEnv } from '@thewoowon/envx';
import { envSchema } from './env.schema';

// Load and validate - throws on error
const env = loadEnv(envSchema);

// Type-safe access
console.log(env.PORT); // number
console.log(env.DATABASE_URL); // string
console.log(env.ENABLE_CACHE); // boolean
```

## 📚 Documentation

### CLI Commands

#### `envx init`

Initialize envx in your project:

```bash
npx envx init
```

#### `envx validate`

Validate your environment variables:

```bash
npx envx validate
npx envx validate --schema custom.schema.ts --env .env.production
```

#### `envx generate-types`

Generate TypeScript type definitions:

```bash
npx envx generate-types
npx envx generate-types --output types/env.d.ts
```

#### `envx encrypt`

Encrypt your .env file:

```bash
npx envx encrypt
npx envx encrypt --input .env --output .env.encrypted
npx envx encrypt --key your-key-here
```

#### `envx decrypt`

Decrypt an encrypted .env file:

```bash
npx envx decrypt --key your-key-here
npx envx decrypt --input .env.encrypted --output .env --key your-key
```

### API Reference

#### `defineEnv(schema)`

Define your environment schema:

```typescript
import { defineEnv } from '@thewoowon/envx';

const schema = defineEnv({
  PORT: 'number',
  NAME: 'string',
});
```

#### `loadEnv(schema, options?)`

Load and validate environment variables:

```typescript
import { loadEnv } from '@thewoowon/envx';

const env = loadEnv(schema, {
  envPath: '.env',           // Path to .env file
  silent: false,             // Suppress warnings
  strict: true,              // Strict mode (default)
  generateTypes: true,       // Generate type definitions
  typesPath: 'env.d.ts',    // Output path for types
});
```

#### `field(config)`

Configure a field with options:

```typescript
import { field } from '@thewoowon/envx';

const schema = defineEnv({
  PORT: field({
    type: 'number',
    default: 3000,
    required: true,
    description: 'Server port number',
  }),
});
```

#### `EnvEncryptor`

Programmatic encryption API:

```typescript
import { EnvEncryptor } from '@thewoowon/envx';

// Generate a key
const key = EnvEncryptor.generateKey();

// Encrypt
const { key, output } = EnvEncryptor.encrypt({
  input: '.env',
  output: '.env.encrypted',
  generateKey: true,
});

// Decrypt
const decrypted = EnvEncryptor.decrypt({
  input: '.env.encrypted',
  key: 'your-key',
});
```

## 🎯 Type System

envx provides full type inference for your environment variables:

```typescript
const schema = defineEnv({
  PORT: 'number',
  NAME: 'string',
  DEBUG: 'boolean',
  OPTIONAL: field({
    type: 'string',
    required: false,
  }),
});

const env = loadEnv(schema);

// TypeScript knows the types!
env.PORT;      // number
env.NAME;      // string
env.DEBUG;     // boolean
env.OPTIONAL;  // string | undefined
```

## 🔐 Security Best Practices

### Encrypting Sensitive Env Files

```bash
# Generate and encrypt
npx envx encrypt --generate-key

# Save the key securely (password manager, secrets vault, etc.)
# Commit .env.encrypted to version control
# DO NOT commit the key!
```

### Team Sharing

```bash
# Team member receives .env.encrypted
# Team lead shares encryption key securely
npx envx decrypt --key <shared-key>
```

### CI/CD Integration

```yaml
# GitHub Actions example
- name: Decrypt env
  run: npx envx decrypt --key ${{ secrets.ENV_KEY }}
```

## 🔄 Migration Guide

### From dotenv

```typescript
// Before (dotenv)
import dotenv from 'dotenv';
dotenv.config();

const port = parseInt(process.env.PORT || '3000');
const dbUrl = process.env.DATABASE_URL!; // Hope it exists!

// After (envx)
import { loadEnv } from '@thewoowon/envx';
import { envSchema } from './env.schema';

const env = loadEnv(envSchema);
const port = env.PORT;        // Typed as number!
const dbUrl = env.DATABASE_URL; // Guaranteed to exist!
```

### From zod

```typescript
// Before (manual zod)
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.string().transform(Number),
  DATABASE_URL: z.string(),
});

const env = envSchema.parse(process.env);

// After (envx)
import { defineEnv, loadEnv } from '@thewoowon/envx';

const schema = defineEnv({
  PORT: 'number',
  DATABASE_URL: 'string',
});

const env = loadEnv(schema);
```

## 🛠️ Advanced Usage

### Custom Validation

```typescript
import { EnvValidator } from '@thewoowon/envx';

const validator = new EnvValidator(schema);
const result = validator.validate(process.env);

if (!result.success) {
  console.error('Validation errors:', result.errors);
}
```

### Programmatic Type Generation

```typescript
import { EnvLoader } from '@thewoowon/envx';

const loader = new EnvLoader(schema, {
  generateTypes: true,
  typesPath: 'generated/env.d.ts',
});

const env = loader.load();
```

## 📦 Project Structure

```
your-project/
├── .env                 # Your actual env (gitignored)
├── .env.example        # Example for team
├── .env.encrypted      # Encrypted version (safe to commit)
├── env.schema.ts       # Schema definition
├── env.d.ts           # Auto-generated types
└── src/
    └── index.ts       # Use loadEnv here
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

## 📄 License

MIT © [thewoowon](https://github.com/thewoowon)

## 🙏 Acknowledgments

Built with:
- TypeScript
- Node.js crypto module
- Commander.js
- Chalk

Inspired by:
- dotenv
- dotenv-safe
- zod
- t3-env

## 📮 Support

- 🐛 [Report Bug](https://github.com/thewoowon/envx/issues)
- 💡 [Request Feature](https://github.com/thewoowon/envx/issues)
- 📖 [Documentation](https://github.com/thewoowon/envx#readme)

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/thewoowon">thewoowon</a>
</p>