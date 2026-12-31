import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Calendar, Info, Star, CreditCard, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link, Navigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReviewModal from '@/components/reviews/ReviewModal';
import StatusPagamentoBadge from '@/components/pagamento/StatusPagamentoBadge';
import { fetchAllPublicProviders } from '@/lib/publicProviders';
import { useAuth } from '@/lib/AuthContext';

const statusConfig = {
  Pendente: { color: "bg-amber-100 text-amber-800 border-amber-200", text: "Pendente" },
  Confirmado: { color: "bg-[#3E8E5A]/10 text-[#3E8E5A] border-[#3E8E5A]/30", text: "Confirmado" },
  "Em Andamento": { color: "bg-orange-100 text-orange-800 border-orange-200", text: "Em Andamento" },
  Concluído: { color: "bg-muted text-foreground border-border", text: "Concluído" },
  Rejeitado: { color: "bg-red-100 text-red-800 border-red-200", text: "Rejeitado" },
  Cancelado: { color: "bg-muted text-foreground border-border", text: "Cancelado" },
};

function providerLabel(request, provider, providersLoaded) {
  if (provider?.full_name) return provider.full_name;
  if (!request.provider_id) return "A equipe vai indicar";
  return providersLoaded ? "Prestador não encontrado" : "Carregando...";
}

// A data do serviço é "aaaa-mm-dd" (parseISO lê no fuso local; new Date mostraria o dia anterior).
function dataDoPedido(request) {
  if (request.date) return format(parseISO(request.date), "PPP", { locale: ptBR });
  if (request.created_date) return `Enviado em ${format(parseISO(request.created_date), "PPP", { locale: ptBR })}`;
  return "Data a combinar";
}

function RequestCard({ request, provider, providersLoaded, onReviewClick, hasReview, payment, onPaymentConfirmed, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      whileHover={{ x: 4, transition: { duration: 0.15 } }}
    >
    <Card className="shadow-md hover:shadow-lg transition-shadow flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-muted-foreground">Prestador:</p>
            <CardTitle className="text-lg">
              {providerLabel(request, provider, providersLoaded)}
            </CardTitle>
          </div>
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}>
            <Badge className={`${statusConfig[request.status]?.color} font-medium`}>
              {statusConfig[request.status]?.text}
            </Badge>
          </motion.div>
        </div>
      </CardHeader>
      <CardContent className="grow space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span>{dataDoPedido(request)}</span>
        </div>
        <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md border border-border whitespace-pre-line">{request.message || "Nenhuma observação enviada."}</p>

        {/* Informações de pagamento */}
        {payment && (
          <div className="border border-border rounded-lg p-3 bg-muted space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <CreditCard className="w-4 h-4" />
                Pagamento
              </div>
              <StatusPagamentoBadge status={payment.status} />
            </div>
            <div className="text-sm text-muted-foreground">
              <span>Total: <strong>R$ {((payment.amount_total || 0) / 100).toFixed(2)}</strong></span>
            </div>
            {payment.status === 'requires_capture' && payment.auto_capture_after && (
              <div className="flex items-center gap-1 text-xs text-amber-700 bg-amber-50 p-2 rounded">
                <Clock className="w-3 h-3 shrink-0" />
                Auto-liberação em: {format(new Date(payment.auto_capture_after), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
              </div>
            )}
          </div>
        )}
      </CardContent>

      {/* Botão avaliação */}
      {((request.status === 'Concluído' && request.provider_id) || hasReview) && (
        <div className="p-4 pt-0">
          <Button
            className="w-full border-border text-foreground"
            variant={hasReview ? "secondary" : "outline-solid"}
            onClick={() => !hasReview && onReviewClick(request, provider)}
            disabled={hasReview}
          >
            <Star className="w-4 h-4 mr-2" />
            {hasReview ? "Serviço Avaliado" : "Avaliar Serviço"}
          </Button>
        </div>
      )}
    </Card>
    </motion.div>
  );
}

export default function MeusPedidosPage() {
  const [reviewingRequest, setReviewingRequest] = useState(null);
  const { isAuthenticated, isLoadingAuth } = useAuth();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => api.auth.me(),
    enabled: isAuthenticated,
  });

  const { data: requests, isLoading: isLoadingRequests } = useQuery({
    queryKey: ['myServiceRequests', user?.email],
    queryFn: () => api.entities.ServiceRequest.filter({}, '-date'),
    enabled: !!user,
    initialData: [],
  });

  const { data: reviews } = useQuery({
    queryKey: ['myReviews', user?.id],
    queryFn: () => api.entities.ServiceReview.filter({ created_by: user.email }),
    enabled: !!user,
    initialData: [],
  });

  const { data: providers, isFetched: providersLoaded } = useQuery({
    queryKey: ['allProviders'],
    queryFn: () => fetchAllPublicProviders(),
    initialData: [],
  });

  const { data: payments, refetch: refetchPayments } = useQuery({
    queryKey: ['myPayments', user?.email],
    queryFn: () => api.entities.Payment.filter({ client_email: user.email }),
    enabled: !!user,
    initialData: [],
  });

  if (isLoadingAuth) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isLoadingRequests) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  const reviewedRequestIds = new Set(reviews.map(r => r.request_id));
  const paymentByRequestId = Object.fromEntries((payments || []).map(p => [p.request_id, p]));

  return (
    <div className="bg-background min-h-screen pb-24">
      {reviewingRequest && (
        <ReviewModal
          request={reviewingRequest.request}
          provider={reviewingRequest.provider}
          user={user}
          onClose={() => setReviewingRequest(null)}
        />
      )}
      <motion.header className="px-5 pt-6 pb-2"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Meus Pedidos</h1>
        <p className="text-sm text-muted-foreground mt-1">Acompanhe, confirme e avalie suas solicitações</p>
      </motion.header>
      <div className="px-5 mt-6">
        {requests && requests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.map((req, i) => {
              const provider = providers.find(p => p.id === req.provider_id);
              const hasReview = reviewedRequestIds.has(req.id);
              const payment = paymentByRequestId[req.id];
              return (
                <RequestCard
                  key={req.id}
                  request={req}
                  provider={provider}
                  providersLoaded={providersLoaded}
                  hasReview={hasReview}
                  payment={payment}
                  index={i}
                  onPaymentConfirmed={refetchPayments}
                  onReviewClick={(request, provider) => setReviewingRequest({ request, provider })}
                />
              );
            })}
          </div>
        ) : (
          <motion.div className="text-center py-12 rounded-2xl bg-card border border-border"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}>
              <Info className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            </motion.div>
            <h3 className="text-xl font-semibold text-foreground">Nenhum pedido encontrado</h3>
            <p className="text-muted-foreground mt-2 mb-6">Por enquanto, nada por aqui. Assim que pintar algo, te aviso!</p>
            <Link to={createPageUrl("Home")}>
              <Button className="bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">Bora resolver</Button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}