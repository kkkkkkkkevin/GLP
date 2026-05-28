const fs = require('fs');
const net = require('net');
const path = require('path');
const tls = require('tls');

const ATTACHMENT_FILE_NAME = 'Datwyler GLP-1 Assurance Checklist-CHN.pdf';
const ATTACHMENT_PATH = path.join(__dirname, 'assets', ATTACHMENT_FILE_NAME);
const MAX_MESSAGE_SIZE_BYTES = 5 * 1024 * 1024;

const DEFAULT_SMTP = {
  host: 'smtp-eu.ser.proofpoint.com',
  port: 465,
  from: 'healthcare.cn@datwyler.com',
  connectionTimeout: 20000,
  greetingTimeout: 15000,
  socketTimeout: 45000,
};

function getEnv(name, fallback = '') {
  return process.env[name] || fallback;
}

function getSmtpConfig() {
  const port = Number(getEnv('SMTP_PORT', DEFAULT_SMTP.port));
  const secureValue = getEnv('SMTP_SECURE');
  const secure = secureValue ? secureValue === 'true' || secureValue === '1' : port === 465;
  const user = getEnv('SMTP_USER') || getEnv('SMTP_USERNAME');
  const pass = getEnv('SMTP_PASS') || getEnv('SMTP_PASSWORD');

  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be configured in the cloud function environment.');
  }

  return {
    host: getEnv('SMTP_HOST', DEFAULT_SMTP.host),
    port,
    secure,
    user,
    pass,
    from: getEnv('SMTP_FROM', DEFAULT_SMTP.from),
    bcc: getEnv('GLP1_EMAIL_BCC'),
    replyTo: getEnv('GLP1_EMAIL_REPLY_TO', DEFAULT_SMTP.from),
    connectionTimeout: Number(getEnv('SMTP_CONNECTION_TIMEOUT', DEFAULT_SMTP.connectionTimeout)),
    greetingTimeout: Number(getEnv('SMTP_GREETING_TIMEOUT', DEFAULT_SMTP.greetingTimeout)),
    socketTimeout: Number(getEnv('SMTP_SOCKET_TIMEOUT', DEFAULT_SMTP.socketTimeout)),
  };
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRecipient(event) {
  const user = event.user || {};
  const contactData = event.contactData || {};
  return String(user.email || contactData.email || event.email || '').trim();
}

function getUser(event) {
  const user = event.user || {};
  const formData = event.formData || {};
  const contactData = event.contactData || {};

  return {
    name: user.name || contactData.name || '',
    company: user.company || formData.field1 || '',
    title: user.title || formData.field2 || '',
    industry: user.industry || formData.field5 || '',
    email: user.email || contactData.email || '',
    phone: user.phone || contactData.phone || '',
  };
}

function buildText(user) {
  return [
    '您好，',
    '',
    '感谢您关注 Datwyler GLP-1 药品包装保障方案。',
    `附件为 ${ATTACHMENT_FILE_NAME}，请查收。`,
    '',
    '提交信息：',
    `姓名：${user.name || '-'}`,
    `公司：${user.company || '-'}`,
    `职位：${user.title || '-'}`,
    `行业：${user.industry || '-'}`,
    `邮箱：${user.email || '-'}`,
    `电话：${user.phone || '-'}`,
    '',
    'Datwyler Healthcare',
  ].join('\n');
}

function buildHtml(user) {
  const rows = [
    ['姓名', user.name],
    ['公司', user.company],
    ['职位', user.title],
    ['行业', user.industry],
    ['邮箱', user.email],
    ['电话', user.phone],
  ].map(([label, value]) => {
    return `<tr><td style="padding:6px 12px;color:#6b7280;">${label}</td><td style="padding:6px 12px;color:#111827;">${escapeHtml(value || '-')}</td></tr>`;
  }).join('');

  return [
    '<div style="font-family:Arial,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#111827;line-height:1.7;">',
    '<p>您好，</p>',
    `<p>感谢您关注 Datwyler GLP-1 药品包装保障方案。附件为 <strong>${escapeHtml(ATTACHMENT_FILE_NAME)}</strong>，请查收。</p>`,
    '<table style="border-collapse:collapse;background:#f9fafb;border:1px solid #e5e7eb;margin-top:16px;">',
    `<tbody>${rows}</tbody>`,
    '</table>',
    '<p style="margin-top:20px;">Datwyler Healthcare</p>',
    '</div>',
  ].join('');
}

function assertAttachmentSize(buffer) {
  const estimatedMessageBytes = Math.ceil(buffer.length * 4 / 3) + 80 * 1024;

  if (estimatedMessageBytes > MAX_MESSAGE_SIZE_BYTES) {
    throw new Error(`Attachment is too large for the 5 MB SMTP relay limit: ${buffer.length} bytes.`);
  }
}

function encodeHeader(value) {
  return `=?UTF-8?B?${Buffer.from(String(value), 'utf8').toString('base64')}?=`;
}

function foldBase64(buffer) {
  return buffer.toString('base64').replace(/.{1,76}/g, '$&\r\n').trim();
}

function normalizeNewlines(value) {
  return String(value).replace(/\r?\n/g, '\r\n');
}

function dotStuff(value) {
  return normalizeNewlines(value)
    .split('\r\n')
    .map((line) => line.startsWith('.') ? `.${line}` : line)
    .join('\r\n');
}

function parseAddressList(value) {
  if (!value) {
    return [];
  }

  return String(value)
    .split(/[;,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildMessage({ from, to, bcc, replyTo, user, attachment }) {
  const boundary = `datwyler-glp1-${Date.now()}`;
  const recipients = [to, ...parseAddressList(bcc)];

  const headers = [
    `From: "Datwyler Healthcare" <${from}>`,
    `To: <${to}>`,
    replyTo ? `Reply-To: <${replyTo}>` : '',
    `Subject: ${encodeHeader('Datwyler GLP-1 Assurance Checklist')}`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
  ].filter(Boolean);

  const body = [
    ...headers,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    foldBase64(Buffer.from(buildText(user), 'utf8')),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    foldBase64(Buffer.from(buildHtml(user), 'utf8')),
    '',
    `--${boundary}`,
    `Content-Type: application/pdf; name="${ATTACHMENT_FILE_NAME}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${ATTACHMENT_FILE_NAME}"`,
    '',
    foldBase64(attachment),
    '',
    `--${boundary}--`,
    '',
  ].join('\r\n');

  return {
    recipients,
    data: body,
  };
}

class SmtpSession {
  constructor(socket, responseTimeout) {
    this.socket = socket;
    this.responseTimeout = responseTimeout;
    this.buffer = '';
    this.waiters = [];
    this.closed = false;

    this.onData = (chunk) => {
      this.buffer += chunk.toString('utf8');
      this.flush();
    };
    this.onError = (err) => {
      this.rejectAll(err);
    };
    this.onClose = () => {
      this.closed = true;
      this.rejectAll(new Error('SMTP socket closed unexpectedly.'));
    };

    socket.on('data', this.onData);
    socket.on('error', this.onError);
    socket.on('close', this.onClose);
  }

  detach() {
    this.socket.off('data', this.onData);
    this.socket.off('error', this.onError);
    this.socket.off('close', this.onClose);
  }

  parseResponse() {
    let cursor = 0;
    const lines = [];

    while (true) {
      const idx = this.buffer.indexOf('\r\n', cursor);
      if (idx === -1) {
        return null;
      }

      const line = this.buffer.slice(cursor, idx);
      lines.push(line);
      cursor = idx + 2;

      if (/^\d{3} /.test(line)) {
        this.buffer = this.buffer.slice(cursor);
        return {
          code: Number(line.slice(0, 3)),
          raw: lines.join('\n'),
        };
      }
    }
  }

  flush() {
    while (this.waiters.length) {
      const response = this.parseResponse();
      if (!response) {
        return;
      }

      const waiter = this.waiters.shift();
      clearTimeout(waiter.timer);
      waiter.resolve(response);
    }
  }

  rejectAll(err) {
    while (this.waiters.length) {
      const waiter = this.waiters.shift();
      clearTimeout(waiter.timer);
      waiter.reject(err);
    }
  }

  readResponse(timeout = this.responseTimeout) {
    const response = this.parseResponse();
    if (response) {
      return Promise.resolve(response);
    }

    if (this.closed) {
      return Promise.reject(new Error('SMTP socket is closed.'));
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiters = this.waiters.filter((waiter) => waiter.timer !== timer);
        const err = new Error('SMTP connection timed out.');
        err.code = 'ETIMEDOUT';
        reject(err);
      }, timeout);

      this.waiters.push({ resolve, reject, timer });
    });
  }

  async command(command, expectedCodes) {
    this.socket.write(`${command}\r\n`);
    const response = await this.readResponse();
    const expected = Array.isArray(expectedCodes) ? expectedCodes : [expectedCodes];

    if (expectedCodes && !expected.includes(response.code)) {
      throw new Error(`SMTP command failed (${command}): ${response.raw}`);
    }

    return response;
  }

  async quit() {
    try {
      await this.command('QUIT', 221);
    } catch (err) {
      // The server may close the socket after DATA; ignore shutdown errors.
    } finally {
      this.socket.end();
    }
  }
}

function connectTcp(host, port, timeout) {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host, port });
    const timer = setTimeout(() => {
      socket.destroy();
      const err = new Error('SMTP connection timed out.');
      err.code = 'ETIMEDOUT';
      reject(err);
    }, timeout);

    socket.once('connect', () => {
      clearTimeout(timer);
      resolve(socket);
    });
    socket.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function connectTls({ host, port, socket, timeout }) {
  return new Promise((resolve, reject) => {
    const tlsSocket = tls.connect({
      host,
      port,
      socket,
      servername: host,
      minVersion: 'TLSv1.2',
    });
    const timer = setTimeout(() => {
      tlsSocket.destroy();
      const err = new Error('SMTP TLS connection timed out.');
      err.code = 'ETIMEDOUT';
      reject(err);
    }, timeout);

    tlsSocket.once('secureConnect', () => {
      clearTimeout(timer);
      resolve(tlsSocket);
    });
    tlsSocket.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

async function connectAndAuth(smtp) {
  let socket;
  let session;

  if (smtp.secure) {
    socket = await connectTls({
      host: smtp.host,
      port: smtp.port,
      timeout: smtp.connectionTimeout,
    });
    session = new SmtpSession(socket, smtp.socketTimeout);
    await session.readResponse(smtp.greetingTimeout);
  } else {
    socket = await connectTcp(smtp.host, smtp.port, smtp.connectionTimeout);
    session = new SmtpSession(socket, smtp.socketTimeout);
    await session.readResponse(smtp.greetingTimeout);
    await session.command('EHLO datwyler-mini', 250);
    await session.command('STARTTLS', 220);
    session.detach();
    socket = await connectTls({
      host: smtp.host,
      socket,
      timeout: smtp.connectionTimeout,
    });
    session = new SmtpSession(socket, smtp.socketTimeout);
  }

  await session.command('EHLO datwyler-mini', 250);

  await session.command('AUTH LOGIN', 334);
  await session.command(Buffer.from(smtp.user, 'utf8').toString('base64'), 334);
  await session.command(Buffer.from(smtp.pass, 'utf8').toString('base64'), 235);

  return session;
}

async function testConnection(smtp) {
  const session = await connectAndAuth(smtp);
  await session.quit();

  return {
    success: true,
    mode: 'diagnostics',
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    from: smtp.from,
  };
}

async function sendMail(smtp, recipient, user, attachment) {
  const message = buildMessage({
    from: smtp.from,
    to: recipient,
    bcc: smtp.bcc,
    replyTo: smtp.replyTo,
    user,
    attachment,
  });

  const session = await connectAndAuth(smtp);

  try {
    await session.command(`MAIL FROM:<${smtp.from}>`, 250);

    for (const rcpt of message.recipients) {
      await session.command(`RCPT TO:<${rcpt}>`, [250, 251]);
    }

    await session.command('DATA', 354);
    session.socket.write(`${dotStuff(message.data)}\r\n.\r\n`);
    const dataResponse = await session.readResponse();

    if (![250, 251].includes(dataResponse.code)) {
      throw new Error(`SMTP DATA failed: ${dataResponse.raw}`);
    }

    return dataResponse.raw;
  } finally {
    await session.quit();
  }
}

function normalizeError(err) {
  const message = err && err.message ? err.message : 'Unknown email error';
  const code = err && err.code ? err.code : '';
  const isTimeout = code === 'ETIMEDOUT' || /timeout/i.test(message);

  return {
    code,
    message: isTimeout ? 'SMTP connection timed out. Check cloud function timeout, SMTP port, and outbound network access.' : message,
    timeout: isTimeout,
  };
}

exports.main = async (event = {}) => {
  try {
    const smtp = getSmtpConfig();

    if (event.mode === 'diagnostics') {
      return await testConnection(smtp);
    }

    const recipient = getRecipient(event);

    if (!isEmail(recipient)) {
      throw new Error('A valid recipient email is required.');
    }

    const user = getUser(event);
    const attachment = fs.readFileSync(ATTACHMENT_PATH);
    assertAttachmentSize(attachment);

    const response = await sendMail(smtp, recipient, user, attachment);

    return {
      success: true,
      response,
    };
  } catch (err) {
    const normalizedError = normalizeError(err);
    console.error('sendGlp1Checklist failed:', err);
    return {
      success: false,
      ...normalizedError,
      error: normalizedError.message,
    };
  }
};
