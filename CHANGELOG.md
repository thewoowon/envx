# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-11-20

### Added
- 🎉 Initial release of envx
- ✅ Schema-based environment variable validation
- 🔒 Full TypeScript support with type inference
- 🔐 AES-256-GCM encryption for env files
- 📝 Automatic TypeScript type definition generation
- 🚀 CLI tools for all operations
- 🎯 Support for string, number, and boolean types
- 🔧 Optional fields with default values
- 📚 Comprehensive documentation and examples
- ✨ Zero runtime dependencies
- 🧪 Full test coverage

### Features
- `defineEnv` - Schema definition helper
- `loadEnv` - Load and validate env variables
- `field` - Field configuration helper
- `EnvValidator` - Validation engine
- `EnvEncryptor` - Encryption/decryption utilities

### CLI Commands
- `envx init` - Initialize project
- `envx validate` - Validate environment
- `envx generate-types` - Generate TypeScript types
- `envx encrypt` - Encrypt env files
- `envx decrypt` - Decrypt env files

## [Unreleased]

### Planned for v0.2
- Zod schema integration
- Custom validators
- KMS integration (AWS, GCP, Azure)
- Cloudflare Workers compatibility
- GitHub Actions integration
- JSON/YAML config support
- Environment profiles
