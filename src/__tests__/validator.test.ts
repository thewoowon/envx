import { EnvValidator } from '../core/validator';
import { EnvSchema } from '../core/types';

describe('EnvValidator', () => {
  describe('string type', () => {
    const schema: EnvSchema = {
      NAME: 'string',
    };

    it('should validate string values', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ NAME: 'John' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.NAME).toBe('John');
      }
    });

    it('should fail on missing required string', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({});

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors).toHaveLength(1);
        expect(result.errors[0].field).toBe('NAME');
      }
    });
  });

  describe('number type', () => {
    const schema: EnvSchema = {
      PORT: 'number',
    };

    it('should convert valid number strings', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ PORT: '3000' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.PORT).toBe(3000);
        expect(typeof result.data.PORT).toBe('number');
      }
    });

    it('should fail on invalid number strings', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ PORT: 'abc' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors[0].field).toBe('PORT');
        expect(result.errors[0].message).toContain('must be a valid number');
      }
    });
  });

  describe('boolean type', () => {
    const schema: EnvSchema = {
      DEBUG: 'boolean',
    };

    it('should convert "true" to boolean', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ DEBUG: 'true' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.DEBUG).toBe(true);
      }
    });

    it('should convert "false" to boolean', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ DEBUG: 'false' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.DEBUG).toBe(false);
      }
    });

    it('should convert "1" and "0"', () => {
      const validator = new EnvValidator(schema);

      const result1 = validator.validate({ DEBUG: '1' });
      expect(result1.success && result1.data.DEBUG).toBe(true);

      const result2 = validator.validate({ DEBUG: '0' });
      expect(result2.success && result2.data.DEBUG).toBe(false);
    });

    it('should fail on invalid boolean strings', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ DEBUG: 'maybe' });

      expect(result.success).toBe(false);
    });
  });

  describe('optional fields', () => {
    const schema: EnvSchema = {
      OPTIONAL: {
        type: 'string',
        required: false,
      },
      REQUIRED: 'string',
    };

    it('should allow missing optional fields', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ REQUIRED: 'value' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.OPTIONAL).toBeUndefined();
        expect(result.data.REQUIRED).toBe('value');
      }
    });
  });

  describe('default values', () => {
    const schema: EnvSchema = {
      PORT: {
        type: 'number',
        default: 3000,
      },
      NODE_ENV: {
        type: 'string',
        default: 'development',
      },
    };

    it('should use default values when not provided', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({});

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.PORT).toBe(3000);
        expect(result.data.NODE_ENV).toBe('development');
      }
    });

    it('should override default values when provided', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ PORT: '8080', NODE_ENV: 'production' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.PORT).toBe(8080);
        expect(result.data.NODE_ENV).toBe('production');
      }
    });
  });

  describe('multiple errors', () => {
    const schema: EnvSchema = {
      PORT: 'number',
      NAME: 'string',
      DEBUG: 'boolean',
    };

    it('should collect all validation errors', () => {
      const validator = new EnvValidator(schema);
      const result = validator.validate({ PORT: 'invalid' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.length).toBeGreaterThan(1);
      }
    });
  });
});
