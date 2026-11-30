/* eslint-disable no-console */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

function curlConfigValue(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

function parseHeaderBlock(headerText) {
  const lines = String(headerText || '').split(/\r?\n/);
  const match = (lines[0] || '').match(/^HTTP\/\S+\s+(\d{3})/i);
  if (!match) return null;
  const headers = new Headers();
  for (const line of lines.slice(1)) {
    const colon = line.indexOf(':');
    if (colon > 0) headers.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return { status: Number(match[1]), headers };
}

function parseResponse(raw, outputPath) {
  const rawText = String(raw || '');
  const fileBuf = outputPath && fs.existsSync(outputPath) ? fs.readFileSync(outputPath) : null;

  // `vercel curl --json --trace -- --output <file>` leaves the trace response
  // empty and writes the header block plus body into the output file itself.
  if (!/^HTTP\/\S+\s+\d{3}/im.test(rawText) && fileBuf) {
    let sepIndex = fileBuf.indexOf('\r\n\r\n');
    let sepLength = 4;
    if (sepIndex < 0) {
      sepIndex = fileBuf.indexOf('\n\n');
      sepLength = 2;
    }
    if (sepIndex < 0) throw new Error('Vercel protected request did not return an HTTP status.');
    const parsed = parseHeaderBlock(fileBuf.subarray(0, sepIndex).toString('utf8'));
    if (!parsed) throw new Error('Vercel protected request did not return an HTTP status.');
    return {
      status: parsed.status,
      headers: parsed.headers,
      text: '',
      bytes: fileBuf.subarray(sepIndex + sepLength)
    };
  }

  const blocks = rawText.split(/\r?\n\r?\n/);
  let headerIndex = -1;
  let status = 0;
  for (let index = 0; index < blocks.length; index += 1) {
    const match = blocks[index].match(/^HTTP\/\S+\s+(\d{3})/i);
    if (match) {
      headerIndex = index;
      status = Number(match[1]);
    }
  }
  if (!status) throw new Error('Vercel protected request did not return an HTTP status.');

  const headers = new Headers();
  if (headerIndex >= 0) {
    for (const line of blocks[headerIndex].split(/\r?\n/).slice(1)) {
      const colon = line.indexOf(':');
      if (colon > 0) headers.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
    }
  }
  const bodyText = fileBuf ? '' : blocks.slice(headerIndex + 1).join('\n\n');
  const bytes = fileBuf || Buffer.from(bodyText);
  return { status, headers, text: bodyText, bytes };
}

function vercelProtectedRequest(url, init = {}, { binary = false, timeout = 60000 } = {}) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'otp-vercel-request-'));
  const headersPath = path.join(tempDir, 'headers.txt');
  const bodyPath = path.join(tempDir, 'request.body');
  const outputPath = binary ? path.join(tempDir, 'response.bin') : '';
  try {
    const headers = new Headers(init.headers || {});
    const headerLines = [];
    for (const [name, value] of headers.entries()) {
      headerLines.push(curlConfigValue(`${name}: ${value}`));
    }
    fs.writeFileSync(headersPath, `${headerLines.join('\n')}\n`, { mode: 0o600 });
    const args = [
      '--yes', 'vercel@latest', 'curl', String(url), '--json', '--trace', '--yes', '--',
      '--include', '--request', String(init.method || 'GET').toUpperCase(), '--header', `@${headersPath}`
    ];
    if (init.body != null) {
      fs.writeFileSync(bodyPath, String(init.body), { mode: 0o600 });
      args.push('--data-binary', `@${bodyPath}`);
    }
    if (outputPath) args.push('--output', outputPath);

    const result = spawnSync('npx', args, {
      encoding: 'utf8',
      timeout,
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let payload;
    try {
      payload = JSON.parse(String(result.stdout || '').trim());
    } catch (_) {
      throw new Error(`Vercel protected request failed${result.status == null ? '' : ` (${result.status})`}.`);
    }
    const response = parseResponse(payload.response, outputPath);
    if (result.error && !response.status) throw result.error;
    return response;
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

module.exports = { vercelProtectedRequest };
