import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import { EnvEncryptor } from '../../core/encrypt';

export interface EncryptOptions {
  input?: string;
  output?: string;
  key?: string;
  generateKey?: boolean;
}

export interface DecryptOptions {
  input?: string;
  output?: string;
  key?: string;
}

export async function encryptCommand(options: EncryptOptions): Promise<void> {
  const cwd = process.cwd();
  const inputPath = options.input || '.env';
  const outputPath = options.output || '.env.encrypted';

  console.log(chalk.cyan('🔒 Encrypting environment file...\n'));

  // Check if input exists
  const resolvedInput = path.resolve(cwd, inputPath);
  if (!fs.existsSync(resolvedInput)) {
    console.error(chalk.red('✗'), `Input file not found: ${inputPath}`);
    process.exit(1);
  }

  try {
    const result = EnvEncryptor.encrypt({
      input: inputPath,
      output: outputPath,
      key: options.key,
      generateKey: options.generateKey || !options.key,
    });

    console.log(chalk.green('✓'), 'Encrypted successfully!');
    console.log(chalk.gray('  Input:'), chalk.bold(inputPath));
    console.log(chalk.gray('  Output:'), chalk.bold(result.output));
    console.log();

    if (options.generateKey || !options.key) {
      console.log(chalk.yellow('⚠'), chalk.bold('IMPORTANT: Save your encryption key!'));
      console.log(chalk.yellow('  Key:'), chalk.bold.cyan(result.key));
      console.log(chalk.gray('  You will need this key to decrypt the file.'));
      console.log(chalk.gray('  Store it securely (e.g., password manager, secrets vault).'));
      console.log();
    }

    console.log(chalk.cyan('Next steps:'));
    console.log(`  • Save the encryption key in a secure location`);
    console.log(`  • You can now commit ${chalk.bold(outputPath)} to version control`);
    console.log(`  • To decrypt: ${chalk.bold(`npx envx decrypt --key <your-key>`)}`);
    console.log();
  } catch (error) {
    console.error(chalk.red('✗'), 'Encryption failed:', (error as Error).message);
    process.exit(1);
  }
}

export async function decryptCommand(options: DecryptOptions): Promise<void> {
  const cwd = process.cwd();
  const inputPath = options.input || '.env.encrypted';
  const outputPath = options.output || '.env';

  console.log(chalk.cyan('🔓 Decrypting environment file...\n'));

  // Check if key is provided
  if (!options.key) {
    console.error(chalk.red('✗'), 'Encryption key is required');
    console.log(chalk.yellow('  Usage:'), chalk.bold('npx envx decrypt --key <your-key>'));
    process.exit(1);
  }

  // Check if input exists
  const resolvedInput = path.resolve(cwd, inputPath);
  if (!fs.existsSync(resolvedInput)) {
    console.error(chalk.red('✗'), `Input file not found: ${inputPath}`);
    process.exit(1);
  }

  try {
    EnvEncryptor.decrypt({
      input: inputPath,
      output: outputPath,
      key: options.key,
    });

    console.log(chalk.green('✓'), 'Decrypted successfully!');
    console.log(chalk.gray('  Input:'), chalk.bold(inputPath));
    console.log(chalk.gray('  Output:'), chalk.bold(outputPath));
    console.log();

    console.log(chalk.yellow('⚠'), 'Remember to add', chalk.bold(outputPath), 'to .gitignore');
    console.log();
  } catch (error) {
    console.error(chalk.red('✗'), 'Decryption failed:', (error as Error).message);
    console.log(chalk.yellow('  Make sure you are using the correct key'));
    process.exit(1);
  }
}
