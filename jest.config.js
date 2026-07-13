module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  testTimeout: 15000,
  collectCoverageFrom: ['src/**/*.js'],
  coveragePathIgnorePatterns: ['/node_modules/', '/src/server.js'],
  reporters: [
    'default',
    ['jest-html-reporters', {
      publicPath: './playwright-report',
      filename: 'jest-report.html',
      openReport: true,
      pageTitle: 'EcoFlux — Resultado dos Testes',
      inlineSource: true,
    }],
  ],
};
