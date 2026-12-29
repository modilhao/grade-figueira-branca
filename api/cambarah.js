// Contador da carta 1 (apresentação) do Residencial Cambarah.
// Cada irmão informa quantas cartas 1 já escreveu. Cada gravação vira um arquivo novo e
// imutável em Vercel Blob: cambarah/<id>/<momento>.json; vale o mais recente de cada pessoa.
// Mesmo padrão do controle das escolas (api/escolas.js).
const { put, list, get } = require('@vercel/blob');
const { liberado } = require('./_acesso');

const META = 129; // lotes edificados no levantamento de 2026
let acesso = process.env.BLOB_ACCESS === 'public' ? 'public' : 'private';
const outro = (a) => (a === 'private' ? 'public' : 'private');

async function lerBlob(url) {
  for (const a of [acesso, outro(acesso)]) {
    try {
      const r = await get(url, { access: a, useCache: false });
      if (r && r.stream) { acesso = a; return JSON.parse(await new Response(r.stream).text()); }
    } catch (e) { /* tenta o outro modo */ }
  }
  return null;
}

async function gravar(caminho, corpo) {
  let ultimoErro;
  for (const a of [acesso, outro(acesso)]) {
    try {
      await put(caminho, corpo, { access: a, contentType: 'application/json', addRandomSuffix: true });
      acesso = a;
      return;
    } catch (e) { ultimoErro = e; }
  }
  throw ultimoErro;
}

function slug(nome) {
  return String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}
const ID = /^[a-z0-9-]{1,40}$/;

function limpa(doc) {
  doc = doc && typeof doc === 'object' ? doc : {};
  const n = Math.round(Number(doc.feitas));
  return {
    nome: String(doc.nome || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    feitas: Number.isFinite(n) && n >= 0 && n <= META ? n : 0,
  };
}

async function ler() {
  const recentes = {};
  let cursor;
  do {
    const r = await list({ prefix: 'cambarah/', limit: 1000, cursor });
    for (const b of r.blobs) {
      const id = b.pathname.split('/')[1];
      if (!ID.test(id)) continue;
      const t = new Date(b.uploadedAt).getTime();
      if (!recentes[id] || t > recentes[id].t || (t === recentes[id].t && b.pathname > recentes[id].p)) {
        recentes[id] = { t, p: b.pathname, url: b.url };
      }
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  const pessoas = {};
  await Promise.all(Object.keys(recentes).map(async (id) => {
    const doc = await lerBlob(recentes[id].url);
    if (doc) pessoas[id] = limpa(doc);
  }));
  return pessoas;
}

function resposta(pessoas) {
  const total = Object.values(pessoas).reduce((s, p) => s + p.feitas, 0);
  return { pessoas, total, meta: META };
}

function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

module.exports = async (req, res) => {
  if (!liberado(req)) return json(res, 401, { erro: 'sem acesso' });
  try {
    if (req.method === 'GET') return json(res, 200, resposta(await ler()));
    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') body = JSON.parse(body || '{}');
      const doc = limpa(body);
      const id = slug(doc.nome);
      if (!doc.nome || !ID.test(id)) return json(res, 400, { erro: 'informe o nome' });
      const momento = new Date().toISOString().replace(/[:.]/g, '-');
      await gravar(`cambarah/${id}/${momento}.json`, JSON.stringify(doc));
      const pessoas = await ler();
      pessoas[id] = doc; // quem gravou vê a própria gravação mesmo se a listagem atrasar
      return json(res, 200, resposta(pessoas));
    }
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { erro: 'método não permitido' });
  } catch (e) {
    return json(res, 500, { erro: 'falha no armazenamento', detalhe: String((e && e.message) || e).slice(0, 300) });
  }
};
