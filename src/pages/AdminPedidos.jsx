import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api } from '@/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Inbox, AlertTriangle } from 'lucide-react';

function dataBr(v) {
  if (!v) return '';
  const d = typeof v?.toDate === 'function' ? v.toDate() : new Date(v);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function linkWhats(numero) {
  const d = String(numero || '').replace(/\D/g, '');
  if (!d) return '';
  return `https://wa.me/${d.startsWith('55') ? d : `55${d}`}`;
}

function Aviso({ erro }) {
  const semPermissao = erro?.status === 403;
  return (
    <div className="flex items-start gap-3 rounded-brand-md bg-orange-50 p-4 text-sm text-neutral-800">
      <AlertTriangle className="h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
      <p>
        {semPermissao
          ? 'O Firestore ainda não deixa o admin ler esta lista. Falta publicar a regra de leitura no console do projeto toca-eventos.'
          : 'Não foi possível carregar esta lista agora. Tente de novo em instantes.'}
      </p>
    </div>
  );
}

function Vazio({ texto }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-neutral-500">
      <Inbox className="h-8 w-8" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

export default function AdminPedidos() {
  const site = useQuery({
    queryKey: ['admin-pedidos-site'],
    queryFn: () => api.entities.PedidoSite.list('-criadoEm'),
    retry: false,
  });
  const logados = useQuery({
    queryKey: ['admin-pedidos-logados'],
    queryFn: () => api.entities.ServiceRequest.list('-created_date'),
    retry: false,
  });
  const queryClient = useQueryClient();
  const concluir = useMutation({
    mutationFn: (id) => api.entities.ServiceRequest.update(id, { status: 'Concluído' }),
    onSuccess: () => {
      toast.success('Pedido concluído. O cliente já pode avaliar.');
      queryClient.invalidateQueries({ queryKey: ['admin-pedidos-logados'] });
    },
    onError: (e) => toast.error('Não deu para concluir o pedido.', { description: e.message }),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header>
        <h1 className="font-nunito text-2xl font-black text-neutral-900">Pedidos</h1>
        <p className="text-neutral-600">Tudo o que chegou pelo site, do mais novo para o mais antigo.</p>
      </header>

      <Card className="rounded-brand-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Formulário do site (sem login)
            {site.data && <Badge variant="secondary">{site.data.length}</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {site.isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin" aria-label="Carregando" />}
          {site.error && <Aviso erro={site.error} />}
          {site.data?.length === 0 && <Vazio texto="Nenhum pedido pelo formulário ainda." />}
          {site.data?.map((p) => (
            <article key={p.id} className="rounded-brand-md border border-neutral-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-neutral-900">{p.nome}</strong>
                <span className="text-xs text-neutral-500">{dataBr(p.criadoEm)}</span>
              </div>
              <p className="text-sm text-neutral-700">
                {[p.servico, p.cidade].filter(Boolean).join(' · ')}
              </p>
              {p.whatsapp && (
                <p className="text-sm">
                  <a className="font-bold text-terracotta underline" href={linkWhats(p.whatsapp)} target="_blank" rel="noopener noreferrer">
                    {p.whatsapp}
                  </a>
                </p>
              )}
              {p.mensagem && <p className="mt-2 whitespace-pre-line text-sm text-neutral-600">{p.mensagem}</p>}
              <p className="mt-2 text-xs text-neutral-400">{[p.origem, p.pagina].filter(Boolean).join(' · ')}</p>
            </article>
          ))}
        </CardContent>
      </Card>

      <Card className="rounded-brand-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Pedidos com login
            {logados.data && <Badge variant="secondary">{logados.data.length}</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {logados.isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin" aria-label="Carregando" />}
          {logados.error && <Aviso erro={logados.error} />}
          {logados.data?.length === 0 && <Vazio texto="Nenhum pedido com login ainda." />}
          {logados.data?.map((p) => (
            <article key={p.id} className="rounded-brand-md border border-neutral-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-neutral-900">{p.client_name || 'Cliente'}</strong>
                <span className="text-xs text-neutral-500">{dataBr(p.created_date)}</span>
              </div>
              <p className="text-sm text-neutral-700">
                {[p.date, p.time, p.status].filter(Boolean).join(' · ')}
              </p>
              {p.client_phone && (
                <p className="text-sm">
                  <a className="font-bold text-terracotta underline" href={linkWhats(p.client_phone)} target="_blank" rel="noopener noreferrer">
                    {p.client_phone}
                  </a>
                </p>
              )}
              {p.message && <p className="mt-2 whitespace-pre-line text-sm text-neutral-600">{p.message}</p>}
              <p className="mt-2 text-xs text-neutral-400">{p.provider_id ? `Prestador: ${p.provider_id}` : 'Sem prestador: a equipe indica'}</p>
              {p.status === 'Confirmado' && (
                <Button size="sm" variant="outline" className="mt-3" disabled={concluir.isPending} onClick={() => concluir.mutate(p.id)}>
                  Marcar como concluído
                </Button>
              )}
            </article>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
