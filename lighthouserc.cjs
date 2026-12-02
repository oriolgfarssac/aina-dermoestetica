const external = process.env.LHCI_BASE_URL;
const base = external ?? 'http://127.0.0.1:4322';
const desktop = process.env.LHCI_PROFILE === 'desktop';
const expectation = { minScore: 1, aggregationMethod: 'median' };

module.exports = {
  ci: {
    collect: {
      ...(external ? {} : {
        startServerCommand: 'npm run preview -- --host 127.0.0.1 --port 4322',
        startServerReadyPattern: 'Local',
      }),
      url: ['/', '/tractaments/', '/tractaments/neteja-facial-profunda/', '/reserva/'].map((path) => base + path),
      numberOfRuns: 3,
      settings: {
        ...(desktop ? { preset: 'desktop' } : {}),
        // Warm runs can mask a render regression. Lighthouse clears storage between samples.
        chromeFlags: '--headless=new',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', expectation],
        'categories:accessibility': ['error', expectation],
        'categories:best-practices': ['error', expectation],
        'categories:seo': ['error', expectation],
        'largest-contentful-paint': ['error', { maxNumericValue: 1500, aggregationMethod: 'median' }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.02, aggregationMethod: 'median' }],
        'total-byte-weight': ['error', { maxNumericValue: 512000, aggregationMethod: 'median' }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: `qa/lighthouse/${desktop ? 'desktop' : 'mobile'}`,
    },
  },
};
