# Contributing to envx

Thank you for your interest in contributing to envx! We welcome contributions from the community.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/envx.git`
3. Create a new branch: `git checkout -b my-feature`
4. Make your changes
5. Run tests: `npm test`
6. Commit your changes: `git commit -am 'Add new feature'`
7. Push to your fork: `git push origin my-feature`
8. Create a Pull Request

## Development Setup

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Format code
npm run format
```

## Project Structure

```
envx/
├── src/
│   ├── core/           # Core functionality
│   │   ├── types.ts    # Type definitions
│   │   ├── validator.ts # Validation logic
│   │   ├── loader.ts   # Env loading
│   │   └── encrypt.ts  # Encryption
│   ├── cli/            # CLI commands
│   │   ├── index.ts
│   │   └── commands/
│   ├── __tests__/      # Test files
│   └── index.ts        # Main entry point
├── dist/               # Build output
└── package.json
```

## Code Style

- Use TypeScript for all new code
- Follow the existing code style
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Keep functions small and focused
- Write tests for new features

## Testing

- Write unit tests for all new features
- Ensure all tests pass before submitting PR
- Aim for high test coverage (>80%)
- Use descriptive test names

## Commit Messages

Follow conventional commit format:

- `feat: Add new feature`
- `fix: Fix bug`
- `docs: Update documentation`
- `test: Add tests`
- `refactor: Refactor code`
- `chore: Update dependencies`

## Pull Request Process

1. Update the README.md with details of changes if needed
2. Update the tests to reflect your changes
3. Ensure all tests pass
4. Update documentation if you're changing functionality
5. Your PR will be reviewed by maintainers

## Feature Requests

Have an idea for a new feature? Please:

1. Check if it's already been requested in [Issues](https://github.com/thewoowon/envx/issues)
2. Create a new issue with the `enhancement` label
3. Describe the feature and its use case
4. Wait for feedback before implementing

## Bug Reports

Found a bug? Please:

1. Check if it's already been reported in [Issues](https://github.com/thewoowon/envx/issues)
2. Create a new issue with the `bug` label
3. Include:
   - Expected behavior
   - Actual behavior
   - Steps to reproduce
   - Environment details (OS, Node version, etc.)
   - Code samples if applicable

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn and grow

## Questions?

Feel free to open an issue with the `question` label if you need help!

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
