// Minimal .env loader (no external dependency)
// Loads key=value pairs from project root .env into process.env if not already set

const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split(/\r?\n/).forEach(line => {
    // skip empty lines and comments
    if (!line || line.trim().startsWith('#')) return;
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (!match) return;
    let key = match[1];
    let val = match[2] || '';
    // remove surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.substring(1, val.length - 1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  });
}

module.exports = {};
