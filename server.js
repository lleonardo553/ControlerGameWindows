/**
 * ControlerGameWindows — Servidor Local & Gerenciador de Perfis
 * Desenvolvedor: Leonardo Marcelino e Inteligência artificial
 * Data do começo do desenvolvimento: 27/11/2026
 *
 * Licenciado exclusivamente para uso gratuito e não comercial.
 * Download oficial:
 *  - https://github.com/lleonardo553/ControlerGameWindows
 *  - https://lleonardo553.netlify.app/
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

const SRC_DIR = path.join(__dirname, 'src');
const PROFILES_DEFAULT_FILE = path.join(__dirname, 'src', 'data', 'default-profiles.json');
const PROFILES_LOCAL_FILE = path.join(__dirname, 'user_profiles.local.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function loadProfiles() {
  try {
    if (fs.existsSync(PROFILES_LOCAL_FILE)) {
      return JSON.parse(fs.readFileSync(PROFILES_LOCAL_FILE, 'utf8'));
    }
    if (fs.existsSync(PROFILES_DEFAULT_FILE)) {
      return JSON.parse(fs.readFileSync(PROFILES_DEFAULT_FILE, 'utf8'));
    }
  } catch (err) {
    console.error('[ControlerGameWindows] Erro ao carregar perfis:', err.message);
  }
  return { activeProfileId: 'padrao-xbox', profiles: [] };
}

function saveProfiles(data) {
  fs.writeFileSync(PROFILES_LOCAL_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // API: Informações do Projeto & Licença Oficial
  if (pathname === '/api/info' && req.method === 'GET') {
    return sendJson(res, 200, {
      projectName: 'ControlerGameWindows',
      developer: 'Leonardo Marcelino e Inteligência artificial',
      startDate: '27/11/2026',
      version: '1.0.0',
      language: 'pt-BR',
      platform: process.platform,
      isWindowsHost: process.platform === 'win32',
      officialLinks: {
        github: 'https://github.com/lleonardo553/ControlerGameWindows',
        creatorSite: 'https://lleonardo553.netlify.app/'
      },
      nonCommercialNotice: 'Proibida a venda deste projeto. Baixe somente pelo repositório oficial ou site do criador.'
    });
  }

  // API: Perfis de Configuração
  if (pathname === '/api/profiles' && req.method === 'GET') {
    return sendJson(res, 200, loadProfiles());
  }

  if (pathname === '/api/profiles' && req.method === 'POST') {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 1024 * 512) {
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(rawBody);
        if (!parsed || !Array.isArray(parsed.profiles)) {
          return sendJson(res, 400, { ok: false, error: 'Formato de perfis inválido.' });
        }
        saveProfiles(parsed);
        return sendJson(res, 200, { ok: true, message: 'Perfis salvos com sucesso!' });
      } catch (e) {
        return sendJson(res, 400, { ok: false, error: 'JSON inválido.' });
      }
    });
    return;
  }

  // API: Ler Licença completa
  if (pathname === '/api/license' && req.method === 'GET') {
    const licensePath = path.join(__dirname, 'LICENSE');
    const text = fs.existsSync(licensePath) ? fs.readFileSync(licensePath, 'utf8') : '';
    return sendJson(res, 200, { license: text });
  }

  // Servir arquivos estáticos da interface (src/)
  let safeRelPath = pathname === '/' ? '/index.html' : pathname;
  safeRelPath = path.normalize(safeRelPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(SRC_DIR, safeRelPath);

  if (!filePath.startsWith(SRC_DIR)) {
    res.writeHead(403);
    return res.end('Acesso negado');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Arquivo não encontrado');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log('==============================================================');
    console.log(' ControlerGameWindows v1.0.0 (Português - BR)');
    console.log(' Desenvolvedor: Leonardo Marcelino e Inteligência artificial');
    console.log(' Início do desenvolvimento: 27/11/2026');
    console.log(` Interface rodando em: http://${HOST}:${PORT}`);
    console.log('==============================================================');
  });
}

module.exports = { server, loadProfiles };
