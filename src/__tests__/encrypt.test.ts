import * as fs from 'fs';
import * as path from 'path';
import { EnvEncryptor } from '../core/encrypt';

const TEST_DIR = path.join(__dirname, '__test_fixtures__');

describe('EnvEncryptor', () => {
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

  describe('generateKey', () => {
    it('should generate a valid encryption key', () => {
      const key = EnvEncryptor.generateKey();
      expect(key).toBeTruthy();
      expect(typeof key).toBe('string');
      expect(key.length).toBe(64); // 32 bytes in hex
    });

    it('should generate unique keys', () => {
      const key1 = EnvEncryptor.generateKey();
      const key2 = EnvEncryptor.generateKey();
      expect(key1).not.toBe(key2);
    });
  });

  describe('encrypt and decrypt', () => {
    it('should encrypt and decrypt successfully', () => {
      const testContent = `PORT=3000
DATABASE_URL=postgres://localhost/test
SECRET=my-secret-key
`;
      const inputPath = path.join(TEST_DIR, '.env.encrypt1');
      const outputPath = path.join(TEST_DIR, '.env.encrypt1.encrypted');

      fs.writeFileSync(inputPath, testContent);

      // Encrypt
      const { key } = EnvEncryptor.encrypt({
        input: inputPath,
        output: outputPath,
        generateKey: true,
      });

      expect(fs.existsSync(outputPath)).toBe(true);
      const encrypted = fs.readFileSync(outputPath, 'utf-8');
      expect(encrypted).toContain('ENVX_ENCRYPTED=');
      expect(encrypted).not.toContain('my-secret-key');

      // Decrypt
      const decryptOutputPath = path.join(TEST_DIR, '.env.encrypt1.decrypted');
      const decrypted = EnvEncryptor.decrypt({
        input: outputPath,
        output: decryptOutputPath,
        key,
      });

      expect(decrypted).toBe(testContent);
      expect(fs.existsSync(decryptOutputPath)).toBe(true);

      const decryptedContent = fs.readFileSync(decryptOutputPath, 'utf-8');
      expect(decryptedContent).toBe(testContent);
    });

    it('should fail with wrong key', () => {
      const testContent = `SECRET=test`;
      const inputPath = path.join(TEST_DIR, '.env.encrypt2');
      const outputPath = path.join(TEST_DIR, '.env.encrypt2.encrypted');

      fs.writeFileSync(inputPath, testContent);

      EnvEncryptor.encrypt({
        input: inputPath,
        output: outputPath,
        generateKey: true,
      });

      const wrongKey = EnvEncryptor.generateKey();

      expect(() => {
        EnvEncryptor.decrypt({
          input: outputPath,
          key: wrongKey,
        });
      }).toThrow();
    });

    it('should use provided key for encryption', () => {
      const testContent = `TEST=value`;
      const inputPath = path.join(TEST_DIR, '.env.encrypt3');
      const outputPath = path.join(TEST_DIR, '.env.encrypt3.encrypted');
      const providedKey = EnvEncryptor.generateKey();

      fs.writeFileSync(inputPath, testContent);

      const { key } = EnvEncryptor.encrypt({
        input: inputPath,
        output: outputPath,
        key: providedKey,
      });

      expect(key).toBe(providedKey);

      const decrypted = EnvEncryptor.decrypt({
        input: outputPath,
        key: providedKey,
      });

      expect(decrypted).toBe(testContent);
    });
  });

  describe('isEncrypted', () => {
    it('should detect encrypted files', () => {
      const encryptedContent = `# Encrypted by envx
ENVX_ENCRYPTED=abc123`;
      const filePath = path.join(TEST_DIR, '.env.check1');

      fs.writeFileSync(filePath, encryptedContent);
      expect(EnvEncryptor.isEncrypted(filePath)).toBe(true);
    });

    it('should detect non-encrypted files', () => {
      const plainContent = `PORT=3000\nNAME=test`;
      const filePath = path.join(TEST_DIR, '.env.check2');

      fs.writeFileSync(filePath, plainContent);
      expect(EnvEncryptor.isEncrypted(filePath)).toBe(false);
    });

    it('should return false for non-existent files', () => {
      const filePath = path.join(TEST_DIR, '.env.nonexistent');
      expect(EnvEncryptor.isEncrypted(filePath)).toBe(false);
    });
  });
});
