import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { LockKeyhole, CreditCard, Zap } from "lucide-react";
import CancelSubscriptionButton from "./CancelSubscriptionButton";

export default function SubscriptionPaywall({ subscriptionStatus, isTrial }) {

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-amber-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-8 text-center">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <LockKeyhole className="w-8 h-8 text-amber-600" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-3">
          Painel Bloqueado
        </h1>

        <p className="text-slate-600 mb-4 leading-relaxed">
          Para usar seu painel, receber pedidos e ser encontrado pelos clientes no Trancoso Resolve, você precisa ter uma assinatura ativa.
        </p>

        {subscriptionStatus && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-6 inline-block">
            <p className="text-sm text-amber-800 font-medium">
              Status atual:{" "}
              <span className="font-bold">
                {subscriptionStatus === "expired"
                  ? "Trial expirado"
                  : subscriptionStatus === "cancelled"
                  ? "Assinatura cancelada"
                  : "Sem assinatura ativa"}
              </span>
            </p>
          </div>
        )}

        <div className="space-y-3">
          <Link to={createPageUrl("Planos")} className="block">
            <Button className="w-full font-bold h-12 text-base bg-linear-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600">
              <CreditCard className="w-5 h-5 mr-2" />
              Assinar o plano Profissional
            </Button>
          </Link>

          <div className="bg-amber-50 rounded-lg p-3 text-left">
            <p className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3" /> O que você terá ao assinar:
            </p>
            <ul className="text-xs text-amber-800 space-y-1">
              <li>✓ Perfil visível para turistas e moradores</li>
              <li>✓ Receba pedidos de agendamento</li>
              <li>✓ Clientes podem chamar via WhatsApp</li>
              <li>✓ Agenda, financeiro e painel completo</li>
            </ul>
          </div>
        </div>

        {isTrial && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400 mb-2">Seu trial expirou. Caso prefira cancelar:</p>
            <CancelSubscriptionButton />
          </div>
        )}

        <p className="text-xs text-slate-400 mt-5">
          Dúvidas? contato@tocaexperience.com.br
        </p>
      </div>
    </div>
  );
}