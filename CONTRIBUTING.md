# Contributing to Capacitor Haptics Composer

First off, thanks for taking the time to contribute! Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

## Local Development Setup

1. Fork the repo and clone it locally.
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Build the plugin:
   ```bash
   pnpm run build
   ```

## Development Workflow

- The plugin uses `eslint` and `prettier` for linting and formatting.
- Husky pre-commit hooks are configured to automatically lint your staged files.
- To format manually, run: `pnpm run format`
- To lint manually, run: `pnpm run lint`

## Making Changes

1. Create your feature branch (`git checkout -b feature/AmazingFeature`)
2. Make your core changes across TypeScript, iOS (Swift/Obj-C), and Android (Java).
3. Ensure the project builds successfully (`pnpm run build`).
4. Commit your changes (`git commit -m 'feat: Add some AmazingFeature'`)
5. Push to the branch (`git push origin feature/AmazingFeature`)
6. Open a Pull Request

## Native Platform Changes

If you are modifying the iOS or Android native code:

- Please ensure you test your changes on physical devices, as iOS and Android simulators do not provide vibration feedback.
- Document any specific OS version limitations in your PR.
