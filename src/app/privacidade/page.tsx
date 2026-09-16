import Link from "next/link";
import { ShieldCheck, ArrowLeft, Lock, Database, Phone, UserCheck } from "lucide-react";

export const metadata = {
  title: "Política de Privacidade & LGPD | Wesley Barber",
  description: "Transparência sobre como tratamos seus dados de agendamento em conformidade com a LGPD.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0d0d0e] text-[#f5ede0] flex flex-col selection:bg-[#d4af37] selection:text-[#0a0a0b]">
      {/* Header */}
      <header className="border-b border-[#36271a] bg-[#110f0d] py-4 px-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-bold text-[#f5c542] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Agendamento</span>
          </Link>
          <span className="font-oswald tracking-wider uppercase text-xs text-[#c4b5a5]">
            Wesley Barber • LGPD
          </span>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 sm:py-12">
        <div className="bg-[#140f0c] border border-[#4a3625] rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#24170e] border border-[#f5c542] text-[#f5c542] flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif-vintage text-white">
              Política de Privacidade & LGPD
            </h1>
            <p className="text-xs text-[#c4b5a5]">
              Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018)
            </p>
          </div>

          <div className="space-y-6 text-sm text-[#d4c6b8] leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#f5c542] font-oswald uppercase tracking-wider flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#f5c542]" /> 1. Quais dados coletamos?
              </h2>
              <p>
                Para realizar o agendamento de serviços na barbearia, coletamos apenas:
              </p>
              <ul className="list-disc list-inside space-y-1 pl-2 text-[#e0d4c7]">
                <li><strong>Nome do Cliente:</strong> Para identificar seu atendimento na cadeira.</li>
                <li><strong>WhatsApp / Telefone com DDD:</strong> Para envio de confirmação, lembretes e link seguro de cancelamento self-service.</li>
                <li><strong>Observação (opcional):</strong> Preferências de corte informadas voluntariamente.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#f5c542] font-oswald uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#f5c542]" /> 2. Qual a finalidade do uso?
              </h2>
              <p>
                Seus dados são utilizados <strong>exclusivamente para a gestão operacional do agendamento</strong>. Nós <strong>NUNCA</strong> vendemos, compartilhamos com terceiros ou enviamos propagandas indesejadas (SPAM).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#f5c542] font-oswald uppercase tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-[#f5c542]" /> 3. Segurança e Retenção
              </h2>
              <p>
                Todas as conexões são 100% protegidas por criptografia SSL/HTTPS. Seus dados ficam salvos em banco de dados seguro em nuvem (PostgreSQL) com isolamento estrito.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#f5c542] font-oswald uppercase tracking-wider flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#f5c542]" /> 4. Seus Direitos (Exclusão de Dados)
              </h2>
              <p>
                Você tem o direito de solicitar a alteração ou exclusão definitiva de seus dados do sistema a qualquer momento, diretamente falando com o Wesley pelo WhatsApp ou no momento do atendimento presencial.
              </p>
            </section>
          </div>

          <div className="pt-6 border-t border-[#36271a] text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#f5c542] hover:bg-[#e0b034] text-black font-condensed font-bold uppercase text-sm tracking-wider px-6 py-3 rounded-xl transition-all shadow-lg"
            >
              Entendido, Voltar ao Agendamento
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
