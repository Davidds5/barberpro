"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, AlertCircle, ArrowLeft, KeyRound } from "lucide-react";
import BarberPole from "@/components/BarberPole";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Credenciais inválidas");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      console.error("Erro no login:", err);
      setErrorMessage("Erro ao conectar com o servidor.");
      setLoading(false);
    }
  };

  const isDev = process.env.NODE_ENV === "development";

  const fillDemoCredentials = () => {
    if (!isDev) return;
    setEmail("admin@barberpro.com");
    setPassword("admin123");
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-[#0c0e12] flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Luz ambiente de fundo vermelho e azul sutil */}
      <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-[#12151e] border-2 border-[#2b354c] rounded-2xl p-7 sm:p-8 shadow-2xl relative z-10 overflow-hidden">
        {/* Borda superior no estilo Barber Pole */}
        <div className="absolute top-0 left-0 right-0 h-2 barber-pole-animated"></div>

        {/* Topo / Marca com Barber Pole animado */}
        <div className="text-center mb-6 pt-2">
          <div className="flex justify-center mb-3">
            <BarberPole size="md" />
          </div>
          <h1 className="text-2xl font-black uppercase text-white tracking-tight font-serif">
            Acesso do Barbeiro
          </h1>
          <p className="text-zinc-400 text-xs mt-1 font-medium">
            Gerenciamento de agenda, serviços e horários
          </p>
        </div>

        {/* Mensagem de Erro */}
        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
              E-mail de Acesso
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu-email@exemplo.com"
                className="w-full bg-[#181d28] border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#181d28] border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold uppercase tracking-wider text-sm transition-all shadow-lg shadow-red-950/50 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Entrando...</span>
              </>
            ) : (
              <span>Entrar no Painel</span>
            )}
          </button>
        </form>

        {/* Botão de Preenchimento Rápido Demo (estritamente em desenvolvimento local) */}
        {isDev && (
          <div className="mt-6 pt-5 border-t border-zinc-800 text-center">
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-bold py-1.5 px-3 rounded-lg border border-red-500/30 hover:border-red-500/50 bg-red-500/10 transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Preencher dados de teste (demo local)</span>
            </button>
          </div>
        )}

        {/* Voltar para página de clientes */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para a página de agendamentos</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
