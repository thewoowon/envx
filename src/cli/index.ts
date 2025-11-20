#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { initCommand } from './commands/init';
import { validateCommand } from './commands/validate';
import { generateTypesCommand } from './commands/generate-types';
import { encryptCommand, decryptCommand } from './commands/encrypt';

const program = new Command();

program
  .name('envx')
  .description('Environment Variable Standard Engine')
  .version('0.1.0');

// Init command
program
  .command('init')
  .description('Initialize envx in your project')
  .action(async () => {
    try {
      await initCommand();
    } catch (error) {
      console.error(chalk.red('Error:'), (error as Error).message);
      process.exit(1);
    }
  });

// Validate command
program
  .command('validate')
  .description('Validate environment variables against schema')
  .option('-s, --schema <path>', 'Path to schema file', 'env.schema.ts')
  .option('-e, --env <path>', 'Path to .env file', '.env')
  .action(async (options) => {
    try {
      await validateCommand(options);
    } catch (error) {
      console.error(chalk.red('Error:'), (error as Error).message);
      process.exit(1);
    }
  });

// Generate types command
program
  .command('generate-types')
  .description('Generate TypeScript type definitions from schema')
  .option('-s, --schema <path>', 'Path to schema file', 'env.schema.ts')
  .option('-o, --output <path>', 'Output path for type definitions', 'env.d.ts')
  .action(async (options) => {
    try {
      await generateTypesCommand(options);
    } catch (error) {
      console.error(chalk.red('Error:'), (error as Error).message);
      process.exit(1);
    }
  });

// Encrypt command
program
  .command('encrypt')
  .description('Encrypt .env file')
  .option('-i, --input <path>', 'Input .env file', '.env')
  .option('-o, --output <path>', 'Output encrypted file', '.env.encrypted')
  .option('-k, --key <key>', 'Encryption key (will generate if not provided)')
  .option('-g, --generate-key', 'Generate a new encryption key', false)
  .action(async (options) => {
    try {
      await encryptCommand(options);
    } catch (error) {
      console.error(chalk.red('Error:'), (error as Error).message);
      process.exit(1);
    }
  });

// Decrypt command
program
  .command('decrypt')
  .description('Decrypt encrypted .env file')
  .option('-i, --input <path>', 'Input encrypted file', '.env.encrypted')
  .option('-o, --output <path>', 'Output .env file', '.env')
  .requiredOption('-k, --key <key>', 'Decryption key')
  .action(async (options) => {
    try {
      await decryptCommand(options);
    } catch (error) {
      console.error(chalk.red('Error:'), (error as Error).message);
      process.exit(1);
    }
  });

// Help text
program.on('--help', () => {
  console.log('');
  console.log('Examples:');
  console.log('  $ envx init');
  console.log('  $ envx validate');
  console.log('  $ envx generate-types -o types/env.d.ts');
  console.log('  $ envx encrypt -i .env -o .env.encrypted');
  console.log('  $ envx decrypt -i .env.encrypted -k your-key-here');
  console.log('');
});

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
