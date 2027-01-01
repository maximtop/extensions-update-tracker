# E2E Tests for Extensions Update Tracker

This directory contains end-to-end integration tests using Playwright for testing the Chrome extension.

## Prerequisites

Install Playwright browsers (first time only):
```bash
pnpm exec playwright install chromium
```

**Note:**
- Tests automatically build the extension to `dist/test/chrome/` before running
- Tests run **headless** — no browser windows appear, and CI needs no virtual
  display. This relies on `channel: 'chromium'` in `fixtures.ts`, which selects
  the full Chromium build; its new headless mode supports extensions, unlike the
  default headless-shell binary. Pass `--headed` to watch a run:
  `pnpm test:e2e --headed`

## Running Tests

### Run all tests (builds automatically)
```bash
pnpm test:e2e
```

### Manual build for tests
If you want to build separately:
```bash
pnpm build:test
```

### Run tests with UI mode (interactive)
```bash
pnpm test:e2e:ui
```

### Debug tests
```bash
pnpm test:e2e:debug
```

### Run specific test file
```bash
pnpm test:e2e 01-basic-functionality
```

## Test Reports

After running tests, view the HTML report:
```bash
pnpm exec playwright show-report
```

## Troubleshooting

### Extension not loading
The tests load the extension from `dist/test/chrome/`. If you run Playwright
directly instead of `pnpm test:e2e`, build it first:
```bash
pnpm build:test
```

### Chromium not found
Install the browser the tests run in:
```bash
pnpm exec playwright install chromium
```

### Tests timing out
The extension might need more time to initialize. The tests include reasonable timeouts, but you can adjust them in individual test files if needed.

## Writing New Tests

1. Create a new file: `tests/e2e/XX-test-name.spec.ts`
2. Import `test` and `expect` from `./fixtures`, not from `@playwright/test`:
   these fixtures start Chromium with the extension loaded
3. Use the `context` fixture to open pages and `extensionId` to build their URLs
4. Use `setupConsoleErrorDetection()` from `./setup` to monitor console errors

Example:
```typescript
import { test, expect } from './fixtures';
import { setupConsoleErrorDetection } from './setup';

test('my new test', async ({ context, extensionId }) => {
    const page = await context.newPage();
    const errorDetector = setupConsoleErrorDetection(page);

    await page.goto(`chrome-extension://${extensionId}/options.html`);
    await expect(page.locator('h1').first()).toBeVisible();

    expect(errorDetector.getErrors()).toEqual([]);
});
```
