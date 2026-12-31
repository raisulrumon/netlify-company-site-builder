const net = require('node:net');
const tls = require('node:tls');

function readSmtpResponse(socket, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('SMTP server connection timed out.'));
    }, timeoutMs);

    function cleanup() {
      clearTimeout(timer);
      socket.off('data', onData);
      socket.off('error', onError);
      socket.off('close', onClose);
    }

    function onError(err) {
      cleanup();
      reject(err);
    }

    function onClose() {
      cleanup();
      reject(new Error('SMTP connection closed unexpectedly.'));
    }

    function onData(chunk) {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/);
      // Keep trailing incomplete line if any
      for (let i = 0; i < lines.length - 1; i += 1) {
        const line = lines[i];
        if (/^\d{3} /.test(line)) {
          const code = Number(line.slice(0, 3));
          cleanup();
          resolve({ code, text: buffer.trim() });
          return;
        }
      }
    }

    socket.on('data', onData);
    socket.on('error', onError);
    socket.on('close', onClose);
  });
}

async function sendCommand(socket, command, expectedCodes, label) {
  if (command !== null) {
    socket.write(`${command}\r\n`);
  }
  const res = await readSmtpResponse(socket);
  const allowed = Array.isArray(expectedCodes) ? expectedCodes : [expectedCodes];
  if (!allowed.includes(res.code)) {
    if (res.code === 535 || res.code === 534) {
      throw new Error('SMTP authentication failed: check your Gmail address and 16-digit App Password.');
    }
    throw new Error(`SMTP ${label} failed (${res.code}): ${res.text}`);
  }
  return res;
}

function connectTlsSocket(host, port) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port, servername: host }, () => resolve(socket));
    socket.setTimeout(15000);
    socket.once('error', reject);
  });
}

function upgradeStartTls(plainSocket, host) {
  return new Promise((resolve, reject) => {
    const tlsSocket = tls.connect({ socket: plainSocket, servername: host }, () => resolve(tlsSocket));
    tlsSocket.once('error', reject);
  });
}

function connectPlainSocket(host, port) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port }, () => resolve(socket));
    socket.setTimeout(15000);
    socket.once('error', reject);
  });
}

function dotStuff(text) {
  return String(text || '')
    .replace(/\r?\n/g, '\r\n')
    .replace(/^\./gm, '..');
}

/**
 * Sends an HTML email via SMTP (implicit TLS on port 465 or STARTTLS on 587).
 */
async function sendSmtpEmail({
  host = 'smtp.gmail.com',
  port = 465,
  user,
  pass,
  fromName = 'Netlify Site Builder',
  to,
  subject,
  html
}) {
  const cleanUser = String(user || '').trim();
  const cleanPass = String(pass || '').replace(/\s+/g, '');
  const cleanHost = String(host || 'smtp.gmail.com').trim();
  const numericPort = Number(port || 465);

  if (!cleanUser || !cleanPass) {
    throw new Error('Gmail SMTP email and App Password are not configured in /admin Settings.');
  }
  if (!to || !String(to).trim()) {
    throw new Error('Recipient email address is required.');
  }

  let socket;
  if (numericPort === 465) {
    socket = await connectTlsSocket(cleanHost, numericPort);
    await sendCommand(socket, null, 220, 'greeting');
    await sendCommand(socket, 'EHLO localhost', 250, 'EHLO');
  } else {
    const plain = await connectPlainSocket(cleanHost, numericPort);
    await sendCommand(plain, null, 220, 'greeting');
    await sendCommand(plain, 'EHLO localhost', 250, 'EHLO');
    await sendCommand(plain, 'STARTTLS', 220, 'STARTTLS');
    socket = await upgradeStartTls(plain, cleanHost);
    await sendCommand(socket, 'EHLO localhost', 250, 'EHLO after STARTTLS');
  }

  try {
    await sendCommand(socket, 'AUTH LOGIN', 334, 'AUTH LOGIN');
    await sendCommand(socket, Buffer.from(cleanUser, 'utf8').toString('base64'), 334, 'SMTP username');
    await sendCommand(socket, Buffer.from(cleanPass, 'utf8').toString('base64'), 235, 'SMTP password');
    await sendCommand(socket, `MAIL FROM:<${cleanUser}>`, 250, 'MAIL FROM');
    await sendCommand(socket, `RCPT TO:<${String(to).trim()}>`, [250, 251], 'RCPT TO');
    await sendCommand(socket, 'DATA', 354, 'DATA');

    const safeFromName = String(fromName || 'Netlify Site Builder').replace(/[\r\n"<>]/g, '');
    const safeSubject = String(subject || 'Verification Code').replace(/[\r\n]/g, ' ');
    const message = [
      `From: "${safeFromName}" <${cleanUser}>`,
      `To: <${String(to).trim()}>`,
      `Subject: ${safeSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=UTF-8',
      '',
      dotStuff(html),
      '.'
    ].join('\r\n');

    await sendCommand(socket, message, 250, 'message body');
    socket.write('QUIT\r\n');
  } finally {
    socket.end();
  }

  return { sent: true, to: String(to).trim() };
}

module.exports = {
  sendSmtpEmail,
  dotStuff
};
