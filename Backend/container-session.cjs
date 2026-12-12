// Compose keeps this directory on a volume so existing tokens survive rebuilds.
if (!process.env.JWT_SECRET) {
  const { randomBytes } = require('node:crypto');
  const { readFileSync, writeFileSync, linkSync, unlinkSync } = require('node:fs');
  const path = '/app/state/jwt-secret';
  try {
    process.env.JWT_SECRET = readFileSync(path, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const temporary = path + '.' + randomBytes(12).toString('hex');
    writeFileSync(temporary, randomBytes(48).toString('hex'), { mode: 0o600, flag: 'wx' });
    try {
      linkSync(temporary, path);
    } catch (linkError) {
      if (linkError.code !== 'EEXIST') throw linkError;
    } finally {
      unlinkSync(temporary);
    }
    process.env.JWT_SECRET = readFileSync(path, 'utf8');
  }
}
