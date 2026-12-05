const fs = require('fs');

// Detecta tu Microsoft Edge automáticamente
const edgePaths = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];

for (const p of edgePaths) {
  if (fs.existsSync(p)) {
    process.env.CHROME_BIN = p;
    break;
  }
}

module.exports = function(config) {
  config.set({
    frameworks: ['jasmine'],
    files: ['tests/tienda.spec.tsx'],
    preprocessors: {
      'tests/tienda.spec.tsx': ['esbuild']
    },
    esbuild: {
      target: 'esnext',
      jsx: 'automatic'
    },
    reporters: ['progress'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    browsers: ['Chrome'], // Usa el CHROME_BIN que ahora apunta a tu Edge
    singleRun: true
  });
};