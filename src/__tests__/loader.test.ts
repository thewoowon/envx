import * as fs from 'fs';
import * as path from 'path';
import { EnvLoader } from '../core/loader';
import { EnvSchema } from '../core/types';

const TEST_DIR = path.join(__dirname, '__test_fixtures__');

describe('EnvLoader', () => {
  beforeAll(() => {
    if (!fs.existsSync(TEST_DIR)) {
      fs.mkdirSync(TEST_DIR, { recursive: true });
    }
  });

  afterAll(() => {
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true });
    }
  });

  describe('parseEnvFile', () => {
    it('should parse basic KEY=VALUE format', () => {
      const envContent = `PORT=3000\nNAME=test\n`;
      const envPath = path.join(TEST_DIR, '.env.test1');
      fs.writeFileSync(envPath, envContent);

      const schema: EnvSchema = {
        PORT: 'number',
        NAME: 'string',
      };

      const loader = new EnvLoader(schema, { envPath, silent: true });
      const result = loader.load();

      expect(result.PORT).toBe(3000);
      expect(result.NAME).toBe('test');
    });

    it('should handle quoted values', () => {
      const envContent = `NAME="John Doe"\nQUOTE='Single'\n`;
      const envPath = path.join(TEST_DIR, '.env.test2');
      fs.writeFileSync(envPath, envContent);

      const schema: EnvSchema = {
        NAME: 'string',
        QUOTE: 'string',
      };

      const loader = new EnvLoader(schema, { envPath, silent: true });
      const result = loader.load();

      expect(result.NAME).toBe('John Doe');
      expect(result.QUOTE).toBe('Single');
    });

    it('should skip comments and empty lines', () => {
      const envContent = `
# This is a comment
PORT=3000

# Another comment
NAME=test
`;
      const envPath = path.join(TEST_DIR, '.env.test3');
      fs.writeFileSync(envPath, envContent);

      const schema: EnvSchema = {
        PORT: 'number',
        NAME: 'string',
      };

      const loader = new EnvLoader(schema, { envPath, silent: true });
      const result = loader.load();

      expect(result.PORT).toBe(3000);
      expect(result.NAME).toBe('test');
    });
  });

  describe('validation integration', () => {
    it('should throw on validation errors', () => {
      const envContent = `PORT=invalid\n`;
      const envPath = path.join(TEST_DIR, '.env.test4');
      fs.writeFileSync(envPath, envContent);

      const schema: EnvSchema = {
        PORT: 'number',
      };

      const loader = new EnvLoader(schema, { envPath, silent: true });

      expect(() => loader.load()).toThrow();
    });

    it('should merge with process.env', () => {
      process.env.TEST_VAR = '999';

      const envContent = `PORT=3000\n`;
      const envPath = path.join(TEST_DIR, '.env.test5');
      fs.writeFileSync(envPath, envContent);

      const schema: EnvSchema = {
        PORT: 'number',
        TEST_VAR: 'number',
      };

      const loader = new EnvLoader(schema, { envPath, silent: true });
      const result = loader.load();

      expect(result.PORT).toBe(3000);
      expect(result.TEST_VAR).toBe(999);

      delete process.env.TEST_VAR;
    });
  });

  describe('type definitions generation', () => {
    it('should generate type definition file when requested', () => {
      const envContent = `PORT=3000\n`;
      const envPath = path.join(TEST_DIR, '.env.test6');
      const typesPath = path.join(TEST_DIR, 'env.d.ts');

      fs.writeFileSync(envPath, envContent);

      const schema: EnvSchema = {
        PORT: {
          type: 'number',
          description: 'Server port',
        },
      };

      const loader = new EnvLoader(schema, {
        envPath,
        silent: true,
        generateTypes: true,
        typesPath,
      });

      loader.load();

      expect(fs.existsSync(typesPath)).toBe(true);
      const content = fs.readFileSync(typesPath, 'utf-8');
      expect(content).toContain('PORT');
      expect(content).toContain('number');
      expect(content).toContain('Server port');
    });
  });
});
