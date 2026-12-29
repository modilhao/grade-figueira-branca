// Código de acesso comum à página e à API. O prefixo _ impede a Vercel de publicar como rota.
function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function codigo() {
  return (process.env.CODIGO || '').trim().toLowerCase();
}
// Sem código desde 29.12.2026: a grade abre direto pelo link.
// Para voltar a exigir o código, crie na Vercel a variável EXIGIR_CODIGO=sim (e mantenha CODIGO).
function aberto() {
  return (process.env.EXIGIR_CODIGO || '').trim().toLowerCase() !== 'sim';
}
function liberado(req) {
  if (aberto()) return true;
  const c = codigo();
  return !!c && cookies(req).gc === c;
}
module.exports = { cookies, codigo, liberado, aberto };
