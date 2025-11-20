import { defineEnv, field, InferEnvSchema } from '../core/types';

describe('Type utilities', () => {
  describe('defineEnv', () => {
    it('should define schema correctly', () => {
      const schema = defineEnv({
        PORT: 'number',
        NAME: 'string',
        DEBUG: 'boolean',
      });

      expect(schema.PORT).toBe('number');
      expect(schema.NAME).toBe('string');
      expect(schema.DEBUG).toBe('boolean');
    });

    it('should work with field configs', () => {
      const schema = defineEnv({
        PORT: field({
          type: 'number',
          default: 3000,
          description: 'Server port',
        }),
        NAME: 'string',
      });

      expect(schema.PORT).toBeDefined();
      expect(schema.NAME).toBe('string');
    });
  });

  describe('Type inference', () => {
    it('should infer correct types', () => {
      const schema = defineEnv({
        PORT: 'number',
        NAME: 'string',
        DEBUG: 'boolean',
      });

      type Env = InferEnvSchema<typeof schema>;

      // These are compile-time checks
      const env: Env = {
        PORT: 3000,
        NAME: 'test',
        DEBUG: true,
      };

      expect(env.PORT).toBe(3000);
      expect(env.NAME).toBe('test');
      expect(env.DEBUG).toBe(true);
    });

    it('should handle optional fields', () => {
      const schema = defineEnv({
        REQUIRED: 'string',
        OPTIONAL: field({
          type: 'string',
          required: false,
        }),
      });

      type Env = InferEnvSchema<typeof schema>;

      // Test that type inference works at runtime
      const env = {
        REQUIRED: 'test',
        OPTIONAL: 'value',
      } as Env;

      expect(env.REQUIRED).toBe('test');
      expect(env.OPTIONAL).toBe('value');
    });
  });

  describe('field helper', () => {
    it('should create field config', () => {
      const config = field({
        type: 'string',
        default: 'test',
        required: false,
        description: 'Test field',
      });

      expect(config.type).toBe('string');
      expect(config.default).toBe('test');
      expect(config.required).toBe(false);
      expect(config.description).toBe('Test field');
    });
  });
});
