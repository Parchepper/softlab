// Optional stress pass. Reuse the regular compression assertions at 330 s.
process.argv.push('--long');
await import('./compression.mjs');
