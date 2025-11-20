import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16; // 128 bits
const SALT_LENGTH = 64; // 512 bits

export interface EncryptOptions {
  input: string;
  output?: string;
  key?: string;
  generateKey?: boolean;
}

export interface DecryptOptions {
  input: string;
  output?: string;
  key: string;
}

export class EnvEncryptor {
  /**
   * Generate a secure encryption key
   */
  static generateKey(): string {
    return crypto.randomBytes(KEY_LENGTH).toString('hex');
  }

  /**
   * Derive key from password using PBKDF2
   */
  private static deriveKey(password: string, salt: Buffer): Buffer {
    return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256');
  }

  /**
   * Encrypt .env file
   */
  static encrypt(options: EncryptOptions): { key: string; output: string } {
    const { input, output, key, generateKey = false } = options;

    // Read input file
    const inputPath = path.resolve(process.cwd(), input);
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Input file not found: ${inputPath}`);
    }

    const content = fs.readFileSync(inputPath, 'utf-8');

    // Generate or use provided key
    const encryptionKey = generateKey ? this.generateKey() : key;
    if (!encryptionKey) {
      throw new Error('Encryption key must be provided or generateKey must be true');
    }

    // Generate salt and derive key
    const salt = crypto.randomBytes(SALT_LENGTH);
    const derivedKey = this.deriveKey(encryptionKey, salt);

    // Generate IV
    const iv = crypto.randomBytes(IV_LENGTH);

    // Create cipher
    const cipher = crypto.createCipheriv(ALGORITHM, derivedKey, iv);

    // Encrypt
    const encrypted = Buffer.concat([cipher.update(content, 'utf-8'), cipher.final()]);

    // Get auth tag
    const authTag = cipher.getAuthTag();

    // Combine: salt + iv + authTag + encrypted
    const combined = Buffer.concat([salt, iv, authTag, encrypted]);

    // Base64 encode
    const encoded = combined.toString('base64');

    // Create output
    const outputContent = `# Encrypted by envx
# To decrypt: npx envx decrypt <file> --key <your-key>
ENVX_ENCRYPTED=${encoded}
`;

    // Write output file
    const outputPath = path.resolve(
      process.cwd(),
      output || input.replace(/\.env$/, '.env.encrypted')
    );
    fs.writeFileSync(outputPath, outputContent, 'utf-8');

    return { key: encryptionKey, output: outputPath };
  }

  /**
   * Decrypt .env file
   */
  static decrypt(options: DecryptOptions): string {
    const { input, output, key } = options;

    // Read encrypted file
    const inputPath = path.resolve(process.cwd(), input);
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Input file not found: ${inputPath}`);
    }

    const content = fs.readFileSync(inputPath, 'utf-8');

    // Extract encrypted data
    const match = content.match(/ENVX_ENCRYPTED=(.+)/);
    if (!match) {
      throw new Error('Invalid encrypted file format');
    }

    const encoded = match[1].trim();
    const combined = Buffer.from(encoded, 'base64');

    // Extract components
    const salt = combined.subarray(0, SALT_LENGTH);
    const iv = combined.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const authTag = combined.subarray(
      SALT_LENGTH + IV_LENGTH,
      SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH
    );
    const encrypted = combined.subarray(SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH);

    // Derive key
    const derivedKey = this.deriveKey(key, salt);

    // Create decipher
    const decipher = crypto.createDecipheriv(ALGORITHM, derivedKey, iv);
    decipher.setAuthTag(authTag);

    // Decrypt
    let decrypted: string;
    try {
      decrypted = decipher.update(encrypted, undefined, 'utf-8') + decipher.final('utf-8');
    } catch (error) {
      throw new Error('Decryption failed. Invalid key or corrupted data.');
    }

    // Write output file
    if (output) {
      const outputPath = path.resolve(process.cwd(), output);
      fs.writeFileSync(outputPath, decrypted, 'utf-8');
    }

    return decrypted;
  }

  /**
   * Check if file is encrypted
   */
  static isEncrypted(filePath: string): boolean {
    if (!fs.existsSync(filePath)) {
      return false;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    return content.includes('ENVX_ENCRYPTED=');
  }
}
