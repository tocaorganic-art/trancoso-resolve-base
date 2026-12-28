// Lê uma foto da coleção resolve_arquivos pela API REST do Firestore.
// Usado pela função /api/arquivo/[id] do Vercel; separado para dar para testar sem rede.
const TIPOS = new Set(['image/webp', 'image/jpeg', 'image/png', 'image/gif']);

export async function lerArquivo(id, { projectId, apiKey, fetcher = fetch } = {}) {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return { ok: false, status: 400, mensagem: 'id inválido' };
  if (!projectId || !apiKey) return { ok: false, status: 503, mensagem: 'Firebase não configurado' };
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/resolve_arquivos/${id}?key=${encodeURIComponent(apiKey)}`;
  let resp;
  try {
    resp = await fetcher(url);
  } catch {
    return { ok: false, status: 502, mensagem: 'falha ao ler' };
  }
  if (resp.status === 404) return { ok: false, status: 404, mensagem: 'não encontrado' };
  if (!resp.ok) return { ok: false, status: 502, mensagem: 'falha ao ler' };
  const doc = await resp.json();
  const dados = doc?.fields?.dados?.stringValue || '';
  const tipo = doc?.fields?.tipo?.stringValue || '';
  if (!dados || !TIPOS.has(tipo)) return { ok: false, status: 404, mensagem: 'não encontrado' };
  return { ok: true, status: 200, tipo, bytes: Buffer.from(dados, 'base64') };
}
