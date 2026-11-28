/**
 * Testes Automatizados — ControlerGameWindows
 * Verifica integridade dos arquivos, metadados do projeto, licença anti-venda e APIs.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { server, loadProfiles } = require('../server');

const ROOT = path.join(__dirname, '..');

function request(port, urlPath) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}${urlPath}`, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

async function run() {
  console.log('Iniciando verificação do projeto ControlerGameWindows...');

  // 1. Verificar README.md e LICENSE
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const license = fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8');

  assert(readme.includes('ControlerGameWindows'), 'README deve conter o nome ControlerGameWindows');
  assert(readme.includes('Leonardo Marcelino e Inteligência artificial'), 'README deve conter os desenvolvedores');
  assert(readme.includes('27/11/2026'), 'README deve conter a data 27/11/2026');
  assert(readme.includes('https://github.com/lleonardo553/ControlerGameWindows'), 'README deve conter o link oficial do GitHub');
  assert(readme.includes('https://lleonardo553.netlify.app/'), 'README deve conter o link oficial do criador');

  assert(license.includes('PROIBIDA'), 'LICENSE deve bloquear a venda do projeto');
  assert(license.includes('https://github.com/lleonardo553/ControlerGameWindows'), 'LICENSE deve exigir o repositório oficial');
  assert(license.includes('https://lleonardo553.netlify.app/'), 'LICENSE deve exigir o site do criador');

  // 2. Verificar perfis padrão
  const profilesData = loadProfiles();
  assert(Array.isArray(profilesData.profiles) && profilesData.profiles.length >= 4, 'Deve possuir pelo menos 4 perfis fáceis em português');

  // 3. Verificar servidor HTTP e APIs
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const infoRes = await request(port, '/api/info');
    assert.strictEqual(infoRes.status, 200);
    const info = JSON.parse(infoRes.body);
    assert.strictEqual(info.projectName, 'ControlerGameWindows');
    assert.strictEqual(info.startDate, '27/11/2026');

    const indexRes = await request(port, '/');
    assert.strictEqual(indexRes.status, 200);
    assert(indexRes.body.includes('Teste de Botões & Analógicos'));
    assert(indexRes.body.includes('Teste de Vibração'));
  } finally {
    server.close();
  }

  console.log('✅ Todos os testes do ControlerGameWindows passaram com sucesso!');
}

run().catch((err) => {
  console.error('❌ Falha nos testes:', err);
  process.exit(1);
});
