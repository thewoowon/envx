/**
 * envx - Environment Variable Standard Engine
 * Type-safe env management with validation, encryption, and auto-generation
 */

// Core exports
export { defineEnv, field } from './core/types';
export { loadEnv, EnvLoader } from './core/loader';
export { EnvValidator } from './core/validator';
export { EnvEncryptor } from './core/encrypt';

// Type exports
export type {
  EnvType,
  EnvFieldConfig,
  EnvSchema,
  InferEnvType,
  InferEnvSchema,
  ValidationError,
  ValidationResult,
  EnvxOptions,
} from './core/types';

export type { EncryptOptions, DecryptOptions } from './core/encrypt';

// Error export
export { EnvxError } from './core/types';
