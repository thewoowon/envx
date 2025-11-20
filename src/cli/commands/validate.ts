import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import { EnvValidator } from '../../core/validator';
import { EnvSchema } from '../../core/types';

export interface ValidateOptions {
  schema?: string;
  env?: string;
}

export async function validateCommand(options: ValidateOptions): Promise<void> {
  const cwd = process.cwd();
  const schemaPath = path.resolve(cwd, options.schema || 'env.schema.ts');
  const envPath = path.resolve(cwd, options.env || '.env');

  console.log(chalk.cyan('🔍 Validating environment variables...\n'));

  // Check if schema file exists
  if (!fs.existsSync(schemaPath)) {
    console.error(chalk.red('✗'), `Schema file not found: ${schemaPath}`);
    console.log(chalk.yellow('  Run'), chalk.bold('npx envx init'), chalk.yellow('to create one'));
    process.exit(1);
  }

  // Load schema
  let schema: EnvSchema;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const schemaModule = require(schemaPath);
    schema = schemaModule.envSchema || schemaModule.default || schemaModule;
  } catch (error) {
    console.error(chalk.red('✗'), 'Failed to load schema:', (error as Error).message);
    process.exit(1);
  }

  // Check if .env file exists
  if (!fs.existsSync(envPath)) {
    console.error(chalk.red('✗'), `Env file not found: ${envPath}`);
    process.exit(1);
  }

  // Parse .env file
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const env = parseEnvFile(envContent);

  // Validate
  const validator = new EnvValidator(schema);
  const result = validator.validate(env);

  if (result.success) {
    console.log(chalk.green('✓'), chalk.bold('Validation successful!'));
    console.log(chalk.gray(`  Found ${Object.keys(result.data).length} valid variables\n`));

    // Show validated variables
    const fields = validator.getFields();
    console.log(chalk.cyan('Validated variables:'));
    for (const field of fields) {
      const config = validator.getFieldConfig(field);
      const value = result.data[field];
      const typeLabel = config ? chalk.gray(`[${config.type}]`) : '';
      const valueStr =
        value === undefined
          ? chalk.gray('(not set)')
          : chalk.green(typeof value === 'string' && value.length > 50 ? '***' : String(value));
      console.log(`  ${chalk.bold(field)} ${typeLabel}: ${valueStr}`);
    }

    console.log(chalk.green('\n✨ All environment variables are valid!\n'));
    process.exit(0);
  } else {
    console.error(chalk.red('✗'), chalk.bold('Validation failed!\n'));
    console.error(chalk.red('Errors:'));
    for (const error of result.errors) {
      console.error(`  ${chalk.red('•')} ${error.message}`);
    }
    console.log();
    process.exit(1);
  }
}

function parseEnvFile(content: string): Record<string, string> {
  const env: Record<string, string> = {};
  const lines = content.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    let value = rawValue.trim();

    // Handle quoted values
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}
