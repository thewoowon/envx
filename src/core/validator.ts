import {
  EnvSchema,
  EnvFieldConfig,
  EnvType,
  ValidationError,
  ValidationResult,
} from './types';

export class EnvValidator {
  constructor(private schema: EnvSchema) {}

  /**
   * Validate raw environment variables against schema
   */
  validate(env: Record<string, string | undefined>): ValidationResult {
    const errors: ValidationError[] = [];
    const data: Record<string, unknown> = {};

    for (const [key, config] of Object.entries(this.schema)) {
      const fieldConfig = this.normalizeConfig(config);
      const rawValue = env[key];

      // Check required
      if (rawValue === undefined || rawValue === '') {
        if (fieldConfig.required !== false) {
          if (fieldConfig.default !== undefined) {
            data[key] = fieldConfig.default;
            continue;
          }
          errors.push({
            field: key,
            message: `Required environment variable "${key}" is missing`,
          });
          continue;
        } else {
          // Optional field with no value
          if (fieldConfig.default !== undefined) {
            data[key] = fieldConfig.default;
          } else {
            data[key] = undefined;
          }
          continue;
        }
      }

      // Type validation and conversion
      const result = this.validateType(key, rawValue, fieldConfig.type);
      if (result.success) {
        data[key] = result.value;
      } else {
        errors.push(result.error);
      }
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    return { success: true, data };
  }

  /**
   * Normalize config to full EnvFieldConfig
   */
  private normalizeConfig(config: EnvType | EnvFieldConfig): EnvFieldConfig {
    if (typeof config === 'string') {
      return { type: config, required: true };
    }
    return {
      ...config,
      required: config.required !== false,
    };
  }

  /**
   * Validate and convert type
   */
  private validateType(
    field: string,
    value: string,
    type: EnvType
  ):
    | { success: true; value: string | number | boolean }
    | { success: false; error: ValidationError } {
    switch (type) {
      case 'string':
        return { success: true, value };

      case 'number': {
        const num = Number(value);
        if (isNaN(num)) {
          return {
            success: false,
            error: {
              field,
              message: `"${field}" must be a valid number`,
              value,
            },
          };
        }
        return { success: true, value: num };
      }

      case 'boolean': {
        const lower = value.toLowerCase();
        if (lower === 'true' || lower === '1' || lower === 'yes') {
          return { success: true, value: true };
        }
        if (lower === 'false' || lower === '0' || lower === 'no') {
          return { success: true, value: false };
        }
        return {
          success: false,
          error: {
            field,
            message: `"${field}" must be a valid boolean (true/false, 1/0, yes/no)`,
            value,
          },
        };
      }

      default:
        return {
          success: false,
          error: {
            field,
            message: `Unknown type "${type}" for field "${field}"`,
            value,
          },
        };
    }
  }

  /**
   * Get all field names from schema
   */
  getFields(): string[] {
    return Object.keys(this.schema);
  }

  /**
   * Get field config
   */
  getFieldConfig(field: string): EnvFieldConfig | undefined {
    const config = this.schema[field];
    return config ? this.normalizeConfig(config) : undefined;
  }
}
