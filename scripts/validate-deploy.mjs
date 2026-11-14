import fs from 'node:fs';

// Checks that netlify.toml still has what keeps the live site working and protected.
// Runs in CI (npm run validate:deploy): a broken redirect or a missing security header
// fails the build here, not on the live site.
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const toml = read('../netlify.toml');
const problems = [];
const need = (ok, message) => { if (!ok) problems.push(message); };

need(/command\s*=\s*"npm run build"/.test(toml), 'build command must be "npm run build"');
need(/publish\s*=\s*"frontend\/dist"/.test(toml), 'publish directory must be "frontend/dist"');
need(/from\s*=\s*"\/api\/\*"[\s\S]*?to\s*=\s*"\/\.netlify\/functions\/api\/api\/:splat"/.test(toml), 'missing /api/* redirect to the API function');
need(/from\s*=\s*"\/sitemap\.xml"/.test(toml), 'missing /sitemap.xml redirect');
need(/from\s*=\s*"\/\*"[\s\S]*?to\s*=\s*"\/index\.html"[\s\S]*?status\s*=\s*200/.test(toml), 'missing SPA fallback to /index.html');

const csp = toml.match(/Content-Security-Policy\s*=\s*"([^"]+)"/)?.[1] ?? '';
need(csp.includes("default-src 'self'"), "CSP must keep default-src 'self'");
need(/script-src 'self'(?: https:\/\/challenges\.cloudflare\.com)?;/.test(csp), 'CSP script-src must stay self (plus only the Cloudflare anti-robot)');
need(csp.includes("frame-ancestors 'none'"), "CSP must keep frame-ancestors 'none'");
need(csp.includes("object-src 'none'"), "CSP must keep object-src 'none'");
need(!/'unsafe-eval'/.test(csp) && !/script-src[^;]*'unsafe-inline'/.test(csp), 'CSP must not allow unsafe scripts');
need(/Strict-Transport-Security\s*=\s*"max-age=\d{8,}/.test(toml), 'missing HSTS of at least a year');
need(/X-Content-Type-Options\s*=\s*"nosniff"/.test(toml), 'missing X-Content-Type-Options: nosniff');

for (const file of ['../netlify/functions/api.mjs', '../netlify/edge-functions/share-preview.js', '../netlify/lib/runtime-defaults.mjs']) {
  need(fs.existsSync(new URL(file, import.meta.url)), `missing ${file.replace('../', '')}`);
}

if (problems.length) { console.error('netlify.toml problems:\n- ' + problems.join('\n- ')); process.exitCode = 1; }
else console.log('Netlify configuration has the redirects, functions and security headers the site needs.');
