# Contributing to fbtee

Thank you for your interest in contributing to fbtee! This guide will help you get started with development.

## Prerequisites

- **Node.js**: Version 24.0.0 or higher
- **pnpm**: Version 10.0.0 or higher

```bash
pnpm env use --global 24
nvm use 24
```

## Getting Started

To set up the project and run tests:

```bash
pnpm install

# Build everything required for unit tests
pnpm build:all

pnpm test
```

The example build step is **required** before running tests, as the test suite depends on the generated translation artifacts.

## Publishing to npm

Update the root and package versions together, including the platform packages
in `packages/fbtee-compiler/npm`. Push a matching `vX.Y.Z` tag on the release commit.
The [push workflow](.github/workflows/push.yml) builds and tests all eight native
targets before publishing the packages to npm. If an upload fails, rerun the
failed job to reuse the same archives.

Configure new packages to trust `nkzw-tech/fbtee`, workflow `push.yml`,
environment `Release` on npm.
