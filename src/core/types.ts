/**
 * Core type definitions for envx
 */

export type EnvType = 'string' | 'number' | 'boolean';

export type EnvFieldConfig = {
  type: EnvType;
  required?: boolean;
  default?: string | number | boolean;
  description?: string;
};

export type EnvSchema = {
  [key: string]: EnvType | EnvFieldConfig;
};

export type InferEnvType<T extends EnvType> = T extends 'string'
  ? string
  : T extends 'number'
  ? number
  : T extends 'boolean'
  ? boolean
  : never;

export type InferEnvSchema<T extends EnvSchema> = {
  [K in keyof T as T[K] extends EnvFieldConfig
    ? T[K]['required'] extends false
      ? never
      : K
    : K]: T[K] extends EnvType
    ? InferEnvType<T[K]>
    : T[K] extends EnvFieldConfig
    ? InferEnvType<T[K]['type']>
    : never;
} & {
  [K in keyof T as T[K] extends EnvFieldConfig
    ? T[K]['required'] extends false
      ? K
      : never
    : never]?: T[K] extends EnvFieldConfig ? InferEnvType<T[K]['type']> : never;
};

export type ValidationError = {
  field: string;
  message: string;
  value?: unknown;
};

export type ValidationResult =
  | { success: true; data: Record<string, unknown> }
  | { success: false; errors: ValidationError[] };

export interface EnvxOptions {
  envPath?: string;
  silent?: boolean;
  strict?: boolean;
  generateTypes?: boolean;
  typesPath?: string;
}

export class EnvxError extends Error {
  constructor(
    message: string,
    public readonly errors?: ValidationError[]
  ) {
    super(message);
    this.name = 'EnvxError';
  }
}

/**
 * Helper function to define env schema with type inference
 */
export function defineEnv<T extends EnvSchema>(schema: T): T {
  return schema;
}

/**
 * Helper to create field config
 */
export function field(config: EnvFieldConfig): EnvFieldConfig {
  return config;
}
