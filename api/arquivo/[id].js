// Serve uma foto guardada no Firestore (coleção resolve_arquivos) como imagem de verdade,
// com cache longo. Lê pela API REST pública do Firestore: a regra deixa qualquer um ler essa
// coleção e ninguém editar, então a mesma URL sempre devolve a mesma foto.
import { lerArquivo } from '../../src/lib/arquivoFirestore.js';

export default async function handler(req, res) {
  const id = String(req.query?.id || '');
  const resultado = await lerArquivo(id, {
    projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    apiKey: process.env.VITE_FIREBASE_API_KEY,
  });
  if (!resultado.ok) {
    res.status(resultado.status).setHeader('Cache-Control', 'no-store').send(resultado.mensagem);
    return;
  }
  res.setHeader('Content-Type', resultado.tipo);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(200).send(resultado.bytes);
}
