// Copia as Tabelas Unificadas SIGTAP mais recentes do FTP do DATASUS para ./tabelas
// e gera lista.json (mesmo formato que o app já usava). Uso: npm ci && npm run sincronizar
import { Client } from 'basic-ftp';
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const HOST = 'ftp2.datasus.gov.br';
const CAMINHO = '/pub/sistemas/tup/downloads/';
const PADRAO = /^TabelaUnificada_(\d{6})_[\w.-]*\.zip$/i;
const MANTER = 24; // competências mais recentes (~50 MB), o resto sai do site
const PASTA = 'tabelas';

const existe = async (p) => stat(p).then(() => true, () => false);

const client = new Client(60_000);
try {
  await client.access({ host: HOST, user: 'anonymous', password: 'anonymous@datasus.gov.br', secure: false });
  const todos = (await client.list(CAMINHO)).filter((f) => PADRAO.test(f.name));
  if (!todos.length) throw new Error('Nenhuma tabela encontrada no FTP (listagem vazia).');
  const itens = todos
    .map((f) => ({ name: f.name, competencia: f.name.match(PADRAO)[1], size: f.size, modifiedAt: f.modifiedAt?.toISOString?.() ?? null }))
    .sort((a, b) => b.competencia.localeCompare(a.competencia) || b.name.localeCompare(a.name))
    .slice(0, MANTER);

  await mkdir(PASTA, { recursive: true });
  for (const it of itens) {
    const destino = join(PASTA, it.name);
    if (await existe(destino) && (await stat(destino)).size === it.size) continue;
    console.log('baixando', it.name);
    await client.downloadTo(destino, CAMINHO + it.name);
    const tam = (await stat(destino)).size;
    if (tam !== it.size) throw new Error(`Tamanho diferente em ${it.name}: ${tam} em vez de ${it.size}`);
  }
  const manter = new Set(itens.map((i) => i.name));
  for (const nome of await readdir(PASTA)) {
    if (nome.endsWith('.zip') && !manter.has(nome)) { console.log('removendo', nome); await rm(join(PASTA, nome)); }
  }
  await writeFile('lista.json', JSON.stringify({ success: true, files: itens }, null, 1) + '\n');
  console.log(`ok: ${itens.length} tabelas, mais recente ${itens[0].competencia}`);
} finally {
  client.close();
}
