"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Scissors,
  Calendar as CalendarIcon,
  Clock,
  DollarSign,
  Users,
  CheckCircle2,
  XCircle,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Edit2,
  MessageSquare,
  AlertCircle,
  CalendarX,
  RefreshCw,
  ShieldCheck,
  Save,
  History,
  ShieldAlert,
  KeyRound,
  Download,
  Copy,
  Check,
} from "lucide-react";
import BarberPole from "@/components/BarberPole";
import BarberEmblem from "@/components/BarberEmblem";
import { formatCurrency, maskPhone, formatDateToBR } from "@/lib/utils";

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
  isActive: boolean;
}

interface Booking {
  id: string;
  clientName: string;
  clientPhone: string;
  startTime: string;
  endTime: string;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED";
  notes: string | null;
  service: {
    id: string;
    name: string;
    duration: number;
    price: number;
  };
}

interface AvailabilityDay {
  weekday: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface DateBlock {
  id: string;
  date: string;
  reason: string | null;
}

const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState<"agenda" | "servicos" | "disponibilidade" | "configuracoes">("agenda");

  // Estados da Agenda
  const [period, setPeriod] = useState<"today" | "week" | "all">("today");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0,
  });
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Estados de Serviços
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    duration: 30,
    price: 40,
    isActive: true,
  });

  // Estados de Disponibilidade
  const [availabilities, setAvailabilities] = useState<AvailabilityDay[]>([]);
  const [dateBlocks, setDateBlocks] = useState<DateBlock[]>([]);
  const [newBlockDate, setNewBlockDate] = useState("");
  const [newBlockReason, setNewBlockReason] = useState("");
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [savingAvail, setSavingAvail] = useState(false);
  const [availSuccessMsg, setAvailSuccessMsg] = useState("");

  // Estados de Regras de Negócio & Segurança (Padrão ObraSync)
  const [settings, setSettings] = useState({
    minCancelHours: 2,
    bufferMinutes: 0,
    maxActiveBookingsPerPhone: 2,
  });
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccessMsg, setSettingsSuccessMsg] = useState("");
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; action: string; details: string | null; ip: string | null; createdAt: string }>>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [revokingSessions, setRevokingSessions] = useState(false);

  // Estados de Troca de Senha
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Estados de Alteração de Telefone/WhatsApp
  const [phoneInput, setPhoneInput] = useState("");
  const [changingPhone, setChangingPhone] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleChangePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneMsg(null);
    try {
      setChangingPhone(true);
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput }),
      });
      const data = await res.json();
      if (res.ok) {
        setPhoneMsg({ type: "success", text: "Número do WhatsApp atualizado com sucesso!" });
        setPhoneInput(maskPhone(data.phone));
        showToast("WhatsApp atualizado com sucesso!");
        loadAuditLogs();
      } else {
        setPhoneMsg({ type: "error", text: data.error || "Erro ao atualizar número." });
      }
    } catch {
      setPhoneMsg({ type: "error", text: "Falha de conexão ao atualizar número." });
    } finally {
      setChangingPhone(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: "error", text: "A confirmação da nova senha não confere." });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMsg({ type: "error", text: "A nova senha deve ter no mínimo 6 caracteres." });
      return;
    }

    try {
      setChangingPassword(true);
      const res = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setPasswordMsg({ type: "success", text: "Senha alterada com sucesso!" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        showToast("Senha atualizada com sucesso!");
        loadAuditLogs();
      } else {
        setPasswordMsg({ type: "error", text: data.error || "Erro ao alterar senha." });
      }
    } catch {
      setPasswordMsg({ type: "error", text: "Falha de conexão ao alterar senha." });
    } finally {
      setChangingPassword(false);
    }
  };

  // Toast
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Compartilhamento do Link de Agendamento
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const handleCopyShareLink = () => {
    const url = typeof window !== "undefined"
      ? `${window.location.origin}/#agendar`
      : "https://barberpro-rose.vercel.app/#agendar";
    navigator.clipboard.writeText(url);
    setCopiedShareLink(true);
    showToast("Link de agendamento copiado! Pronto para enviar no WhatsApp.");
    setTimeout(() => setCopiedShareLink(false), 3000);
  };

  // Modal de Confirmação Customizado (Substitui confirm nativo)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    confirmVariant?: "danger" | "warning";
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => {},
  });

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadBookings = useCallback(async () => {
    try {
      setLoadingBookings(true);
      const res = await fetch(`/api/admin/bookings?period=${period}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setBookings(data.bookings || []);
        setStats(data.stats || { total: 0, confirmed: 0, completed: 0, cancelled: 0, revenue: 0 });
      } else {
        showToast(data.error || "Erro ao carregar agendamentos", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Erro ao carregar agendamentos", "error");
    } finally {
      setLoadingBookings(false);
    }
  }, [period, router]);

  const loadServices = useCallback(async () => {
    try {
      setLoadingServices(true);
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      if (res.ok) {
        setServices(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingServices(false);
    }
  }, []);

  const loadAvailability = useCallback(async () => {
    try {
      setLoadingAvail(true);
      const res = await fetch("/api/admin/availability");
      const data = await res.json();
      if (res.ok) {
        const daysMap = new Map<number, AvailabilityDay>();
        (data.availabilities || []).forEach((a: AvailabilityDay) => daysMap.set(a.weekday, a));
        const fullDays: AvailabilityDay[] = [];
        for (let i = 0; i < 7; i++) {
          fullDays.push(
            daysMap.get(i) || {
              weekday: i,
              startTime: "09:00",
              endTime: "19:00",
              isActive: i !== 0,
            }
          );
        }
        setAvailabilities(fullDays);
        setDateBlocks(data.dateBlocks || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAvail(false);
    }
  }, []);

  // 4. Carregar Configurações
  const loadSettings = useCallback(async () => {
    try {
      setLoadingSettings(true);
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (res.ok) {
        setSettings({
          minCancelHours: data.minCancelHours ?? 2,
          bufferMinutes: data.bufferMinutes ?? 0,
          maxActiveBookingsPerPhone: data.maxActiveBookingsPerPhone ?? 2,
        });
        if (data.phone) setPhoneInput(maskPhone(data.phone));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  // 5. Carregar Logs de Auditoria
  const loadAuditLogs = useCallback(async () => {
    try {
      setLoadingLogs(true);
      const res = await fetch("/api/admin/audit");
      const data = await res.json();
      if (res.ok) {
        setAuditLogs(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  // Salvar Configurações
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        setSettingsSuccessMsg("Configurações salvas com sucesso!");
        setTimeout(() => setSettingsSuccessMsg(""), 3500);
        showToast("Configurações atualizadas!");
        loadAuditLogs();
      } else {
        showToast(data.error || "Erro ao salvar configurações", "error");
      }
    } catch {
      showToast("Falha ao salvar configurações", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  // Revogação de Sessões (Padrão ObraSync)
  const executeRevokeSessions = async () => {
    try {
      setRevokingSessions(true);
      const res = await fetch("/api/admin/auth/revoke-sessions", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        showToast("Todas as outras sessões foram revogadas com sucesso!");
        loadAuditLogs();
      } else {
        showToast(data.error || "Erro ao revogar sessões", "error");
      }
    } catch {
      showToast("Falha de conexão ao revogar sessões", "error");
    } finally {
      setRevokingSessions(false);
    }
  };

  const handleRevokeSessions = () => {
    setConfirmDialog({
      isOpen: true,
      title: "Revogar Todas as Outras Sessões?",
      description: "Deseja desconectar todas as outras sessões ativas? Quaisquer dispositivos ou celulares logados anteriormente serão desconectados na hora.",
      confirmText: "Derrubar Sessões",
      confirmVariant: "danger",
      onConfirm: executeRevokeSessions,
    });
  };

  useEffect(() => {
    if (currentTab === "agenda") loadBookings();
  }, [currentTab, loadBookings]);

  useEffect(() => {
    if (currentTab === "servicos") loadServices();
    if (currentTab === "disponibilidade") loadAvailability();
    if (currentTab === "configuracoes") {
      loadSettings();
      loadAuditLogs();
    }
  }, [currentTab, loadServices, loadAvailability, loadSettings, loadAuditLogs]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const handleUpdateBookingStatus = async (id: string, status: "CONFIRMED" | "CANCELLED" | "COMPLETED") => {
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        showToast(
          status === "CANCELLED"
            ? "Agendamento cancelado"
            : status === "COMPLETED"
            ? "Atendimento concluído com sucesso"
            : "Status atualizado"
        );
        loadBookings();
      } else {
        showToast("Erro ao atualizar status", "error");
      }
    } catch {
      showToast("Falha de conexão", "error");
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingService
        ? `/api/admin/services/${editingService.id}`
        : "/api/admin/services";
      const method = editingService ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceForm),
      });

      if (res.ok) {
        showToast(editingService ? "Serviço atualizado!" : "Serviço criado com sucesso!");
        setIsServiceModalOpen(false);
        setEditingService(null);
        setServiceForm({ name: "", description: "", duration: 30, price: 40, isActive: true });
        loadServices();
      } else {
        const d = await res.json();
        showToast(d.error || "Erro ao salvar serviço", "error");
      }
    } catch {
      showToast("Falha ao salvar serviço", "error");
    }
  };

  const executeDeleteService = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Serviço removido/desativado");
        loadServices();
      } else {
        showToast("Erro ao excluir", "error");
      }
    } catch {
      showToast("Erro de rede", "error");
    }
  };

  const handleDeleteService = (id: string, name?: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "Excluir / Desativar Serviço?",
      description: `Deseja realmente desativar o serviço ${name ? `"${name}"` : ""} da bancada?`,
      confirmText: "Excluir Serviço",
      confirmVariant: "danger",
      onConfirm: () => executeDeleteService(id),
    });
  };

  const handleSaveWeekSchedule = async () => {
    try {
      setSavingAvail(true);
      const res = await fetch("/api/admin/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(availabilities),
      });
      if (res.ok) {
        setAvailSuccessMsg("Horários da semana salvos com sucesso!");
        setTimeout(() => setAvailSuccessMsg(""), 3500);
      } else {
        showToast("Erro ao salvar horários", "error");
      }
    } catch {
      showToast("Falha na conexão", "error");
    } finally {
      setSavingAvail(false);
    }
  };

  const handleAddDateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate) return;
    try {
      const res = await fetch("/api/admin/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: newBlockDate,
          reason: newBlockReason.trim() || "Folga",
        }),
      });
      if (res.ok) {
        showToast("Data bloqueada com sucesso!");
        setNewBlockDate("");
        setNewBlockReason("");
        loadAvailability();
      } else {
        const d = await res.json();
        showToast(d.error || "Erro ao bloquear", "error");
      }
    } catch {
      showToast("Falha ao bloquear data", "error");
    }
  };

  const handleRemoveDateBlock = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/availability?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Bloqueio removido!");
        loadAvailability();
      }
    } catch {
      showToast("Erro ao remover bloqueio", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0907] text-[#f5ede0] flex flex-col selection:bg-[#d4af37] selection:text-[#0a0a0b]">
      {/* Friso Clássico Superior de Madeira Nobre e Ouro Velho (mesmo da landing page) */}
      <div className="h-2 w-full vintage-trim"></div>

      {/* Toast flutuante */}
      {toastMessage && (
        <div
          className={`fixed top-4 right-4 z-50 py-2.5 px-4 rounded-xl shadow-xl text-sm font-medium border flex items-center gap-2 animate-in fade-in slide-in-from-top-4 ${
            toastMessage.type === "success"
              ? "bg-[#142214]/95 text-[#9ed487] border-[#385628]"
              : "bg-[#271315]/95 text-[#e58a8d] border-[#5a2529]"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#86bf6c]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#e58a8d]" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO ESTILIZADO */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#16120e] border-2 border-[#5a422d] p-6 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.95)] space-y-5 text-left relative animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-[#261416] border border-[#5a2529] text-[#e58a8d] shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1 pr-2">
                <h3 className="font-oswald text-lg font-bold uppercase text-white tracking-wide">
                  {confirmDialog.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#d4c7b8] leading-relaxed">
                  {confirmDialog.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#36271a]">
              <button
                type="button"
                onClick={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
                className="py-2.5 px-4 text-xs font-oswald font-bold uppercase tracking-wider text-[#c4b5a5] hover:text-white hover:bg-[#251b14] border border-[#4a3625] transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmDialog.onConfirm();
                  setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
                }}
                className="py-2.5 px-5 text-xs font-oswald font-bold uppercase tracking-wider text-[#0d0a08] bg-gradient-to-b from-[#e5c158] via-[#d4af37] to-[#aa8022] border border-[#fff3cc] shadow-[2px_2px_0px_#000] hover:brightness-110 transition-all cursor-pointer"
              >
                {confirmDialog.confirmText || "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Administrativo Unificado com Brasão BarberPro */}
      <header className="border-b border-[#36271a] bg-[#110e0c]/95 backdrop-blur-md sticky top-0 z-40 shadow-2xl">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          
          {/* Brasão Oficial + Identidade Wesley EST. 2024 */}
          <div className="flex items-center gap-3.5">
            <BarberEmblem size={42} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-condensed text-2xl sm:text-3xl font-black uppercase text-white tracking-wider leading-none">
                  Barbearia Guga
                </span>
                <span className="text-[10px] uppercase font-cinzel font-bold tracking-widest px-2 py-0.5 bg-[#24170e] text-[#f3d898] border border-[#6b4e2a]">
                  EST. 2024
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-condensed font-bold tracking-wider px-2 py-0.5 bg-[#1b140f] text-[#d4af37] border border-[#523b26]">
                  Bancada Master
                </span>
              </div>
              <p className="text-[11px] text-[#b8aba0] font-serif-vintage italic mt-0.5">
                Painel de Controle • Gestão da Barbearia
              </p>
            </div>
          </div>

          {/* Ações do Topo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              title="Copiar o link oficial de agendamento para enviar aos clientes"
              className="flex items-center gap-1.5 text-xs text-[#0d0a08] bg-gradient-to-b from-[#f5d77f] via-[#d4af37] to-[#aa8022] hover:brightness-110 py-2 px-3.5 font-bold transition-all shadow-[2px_2px_0px_#000] border border-[#fff3cc] cursor-pointer"
            >
              {copiedShareLink ? (
                <Check className="w-3.5 h-3.5 text-emerald-950 stroke-[3]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#0d0a08]" />
              )}
              <span>{copiedShareLink ? "Link Copiado!" : "Copiar Link do Site"}</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 text-xs text-[#f3d898] hover:text-white py-2 px-3.5 border border-[#6b4e2a] bg-[#1a130e] hover:bg-[#291b12] font-semibold transition-all shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Ver Site Público</span>
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-[#df8286] hover:text-rose-200 py-2 px-3.5 border border-[#4d1f22] bg-[#241113] hover:bg-[#381619] font-semibold transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* Abas de Navegação com Destaque Ouro Velho */}
        <div className="max-w-6xl mx-auto px-4 flex gap-1 border-t border-[#26190f] overflow-x-auto scrollbar-none">
          <button
            onClick={() => setCurrentTab("agenda")}
            className={`py-3 px-4 text-xs font-oswald uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              currentTab === "agenda"
                ? "border-[#d4af37] text-[#f3d898] font-bold bg-[#1a140f]/70"
                : "border-transparent text-[#9c8b7c] hover:text-[#e8d8c8] hover:bg-[#16100c]/40"
            }`}
          >
            <CalendarIcon className="w-4 h-4 text-[#d4af37]" />
            <span>Agenda & Clientes</span>
          </button>

          <button
            onClick={() => setCurrentTab("servicos")}
            className={`py-3 px-4 text-xs font-oswald uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              currentTab === "servicos"
                ? "border-[#d4af37] text-[#f3d898] font-bold bg-[#1a140f]/70"
                : "border-transparent text-[#9c8b7c] hover:text-[#e8d8c8] hover:bg-[#16100c]/40"
            }`}
          >
            <Scissors className="w-4 h-4 text-[#d4af37]" />
            <span>Serviços & Preços</span>
          </button>

          <button
            onClick={() => setCurrentTab("disponibilidade")}
            className={`py-3 px-4 text-xs font-oswald uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              currentTab === "disponibilidade"
                ? "border-[#d4af37] text-[#f3d898] font-bold bg-[#1a140f]/70"
                : "border-transparent text-[#9c8b7c] hover:text-[#e8d8c8] hover:bg-[#16100c]/40"
            }`}
          >
            <Clock className="w-4 h-4 text-[#d4af37]" />
            <span>Horários & Bloqueios</span>
          </button>

          <button
            onClick={() => setCurrentTab("configuracoes")}
            className={`py-3 px-4 text-xs font-oswald uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              currentTab === "configuracoes"
                ? "border-[#d4af37] text-[#f3d898] font-bold bg-[#1a140f]/70"
                : "border-transparent text-[#9c8b7c] hover:text-[#e8d8c8] hover:bg-[#16100c]/40"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
            <span>Regras & Segurança</span>
          </button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {/* ================= ABA 1: AGENDA ================= */}
        {currentTab === "agenda" && (
          <div className="space-y-6">
            {/* CARD RÁPIDO: LINK DE AGENDAMENTO PARA ENVIAR AOS CLIENTES */}
            <div className="bg-gradient-to-r from-[#1c140d] via-[#140e0a] to-[#120d09] border-2 border-[#684928] p-4 sm:p-5 shadow-[3px_3px_0px_#000] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-condensed font-bold uppercase tracking-widest bg-[#2d1c10] text-[#f5c542] border border-[#7a582e] px-2 py-0.5">
                    Link Oficial de Agendamento
                  </span>
                  <span className="text-xs text-[#d4c7b8]">Copie ou mande direto para os clientes agendarem</span>
                </div>
                <div className="flex items-center gap-2 pt-1 font-mono text-xs sm:text-sm text-[#fce289] font-bold">
                  <span className="bg-[#0b0806] px-3 py-1.5 border border-[#3d2a1b] rounded-md truncate max-w-xs sm:max-w-md select-all">
                    https://barberpro-rose.vercel.app/#agendar
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full md:w-auto">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 text-xs font-oswald uppercase tracking-wider font-bold py-2.5 px-4 bg-gradient-to-b from-[#f5d77f] via-[#d4af37] to-[#aa8022] text-[#0d0a08] hover:brightness-110 border border-[#fff3cc] shadow-[2px_2px_0px_#000] transition-all cursor-pointer"
                >
                  {copiedShareLink ? (
                    <Check className="w-4 h-4 text-emerald-950 stroke-[3]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#0d0a08]" />
                  )}
                  <span>{copiedShareLink ? "Copiado!" : "Copiar Link"}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    "Olá! Segue o link para agendar seu corte na Barbearia Guga sem filas e com hora marcada:\nhttps://barberpro-rose.vercel.app/#agendar"
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 text-xs font-oswald uppercase tracking-wider font-bold py-2.5 px-4 bg-[#1f6b3b] hover:bg-[#258548] text-white border border-[#2ecc71] shadow-[2px_2px_0px_#000] transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Enviar no WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Cards de Métricas com Hierarquia Real e Paleta Preto/Dourado */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* CARD HERO: FATURAMENTO (CARD ÂNCORA EM COURO E OURO) */}
              <div className="relative bg-gradient-to-br from-[#1f150e] via-[#140e0a] to-[#0d0907] border-2 border-[#d4af37] p-5 shadow-[4px_4px_0px_#422b19] sm:col-span-2 lg:col-span-1">
                <div className="absolute inset-1 border border-[#d4af37]/20 pointer-events-none" />
                
                <div className="flex items-center justify-between text-[#d4af37] mb-2">
                  <span className="text-[11px] font-condensed font-bold uppercase tracking-[0.2em] text-[#e8c872]">
                    Faturamento
                  </span>
                  <div className="w-7 h-7 bg-[#2e1d11] border border-[#d4af37]/60 flex items-center justify-center shadow-inner">
                    <span className="font-cinzel text-xs font-bold text-[#f3d898]">R$</span>
                  </div>
                </div>

                <div className="text-2xl sm:text-3xl font-black font-serif-vintage text-[#fef9f0] tracking-tight mt-1">
                  {formatCurrency(stats.revenue)}
                </div>
                
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#3d2b1d]">
                  <p className="text-[11px] text-[#baa490] font-medium">Previsto no período</p>
                  <span className="text-[10px] font-cinzel font-bold text-[#d4af37] uppercase">
                    {stats.confirmed} Cortes
                  </span>
                </div>
              </div>

              {/* CARD 2: TOTAL CLIENTES */}
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-5 relative shadow-[2px_2px_0px_#000]">
                <div className="flex items-center justify-between text-[#a89582] mb-2">
                  <span className="text-[11px] font-condensed font-bold uppercase tracking-[0.18em]">
                    Total Clientes
                  </span>
                  <div className="p-1.5 bg-[#1f1610] border border-[#4a3424] text-[#d4af37]">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black font-oswald text-white tracking-wide">
                  {stats.total}
                </div>
                <p className="text-[11px] text-[#8c7a6b] mt-2 pt-2 border-t border-[#24170e]">
                  Registrados no filtro
                </p>
              </div>

              {/* CARD 3: CONFIRMADOS NA CADEIRA */}
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-5 relative shadow-[2px_2px_0px_#000]">
                <div className="flex items-center justify-between text-[#a89582] mb-2">
                  <span className="text-[11px] font-condensed font-bold uppercase tracking-[0.18em]">
                    Confirmados
                  </span>
                  <div className="p-1.5 bg-[#172013] border border-[#374e2d] text-[#86bf6c]">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black font-oswald text-[#a4d48f] tracking-wide">
                  {stats.confirmed}
                </div>
                <p className="text-[11px] text-[#8c7a6b] mt-2 pt-2 border-t border-[#24170e]">
                  Aguardando na cadeira
                </p>
              </div>

              {/* CARD 4: HORÁRIOS LIBERADOS / CANCELADOS */}
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-5 relative shadow-[2px_2px_0px_#000]">
                <div className="flex items-center justify-between text-[#a89582] mb-2">
                  <span className="text-[11px] font-condensed font-bold uppercase tracking-[0.18em]">
                    Cancelados
                  </span>
                  <div className="p-1.5 bg-[#241415] border border-[#522527] text-[#d87c80]">
                    <XCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black font-oswald text-[#d87c80] tracking-wide">
                  {stats.cancelled}
                </div>
                <p className="text-[11px] text-[#8c7a6b] mt-2 pt-2 border-t border-[#24170e]">
                  Horários liberados
                </p>
              </div>
            </div>

            {/* Filtro de Período & Exportação */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-1.5 bg-[#140f0c] border border-[#382618] p-1 shadow-[2px_2px_0px_#000]">
                <button
                  onClick={() => setPeriod("today")}
                  className={`py-1.5 px-3.5 text-xs font-oswald uppercase tracking-wider transition-all cursor-pointer ${
                    period === "today"
                      ? "bg-[#291b11] text-[#f3d898] border border-[#7d5628] font-bold shadow-sm"
                      : "text-[#9c8b7c] hover:text-white"
                  }`}
                >
                  Hoje
                </button>
                <button
                  onClick={() => setPeriod("week")}
                  className={`py-1.5 px-3.5 text-xs font-oswald uppercase tracking-wider transition-all cursor-pointer ${
                    period === "week"
                      ? "bg-[#291b11] text-[#f3d898] border border-[#7d5628] font-bold shadow-sm"
                      : "text-[#9c8b7c] hover:text-white"
                  }`}
                >
                  Esta Semana
                </button>
                <button
                  onClick={() => setPeriod("all")}
                  className={`py-1.5 px-3.5 text-xs font-oswald uppercase tracking-wider transition-all cursor-pointer ${
                    period === "all"
                      ? "bg-[#291b11] text-[#f3d898] border border-[#7d5628] font-bold shadow-sm"
                      : "text-[#9c8b7c] hover:text-white"
                  }`}
                >
                  Todos
                </button>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/api/admin/reports/export?type=bookings"
                  download
                  title="Baixar histórico completo de agendamentos e faturamento em CSV/Excel"
                  className="flex items-center gap-1.5 text-xs text-[#d8c7b5] hover:text-white bg-[#1a130e] hover:bg-[#261b14] border border-[#4a3424] py-2 px-3.5 font-bold transition-all shadow-[2px_2px_0px_#000]"
                >
                  <Download className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span className="hidden sm:inline">Exportar Cortes (CSV)</span>
                  <span className="sm:hidden">Cortes CSV</span>
                </a>

                <a
                  href="/api/admin/reports/export?type=clients"
                  download
                  title="Baixar lista consolidada de clientes e gastos em CSV/Excel"
                  className="flex items-center gap-1.5 text-xs text-[#d8c7b5] hover:text-white bg-[#1a130e] hover:bg-[#261b14] border border-[#4a3424] py-2 px-3.5 font-bold transition-all shadow-[2px_2px_0px_#000]"
                >
                  <Users className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span className="hidden sm:inline">Base de Clientes (CSV)</span>
                  <span className="sm:hidden">Clientes CSV</span>
                </a>

                <button
                  onClick={() => loadBookings()}
                  disabled={loadingBookings}
                  className="flex items-center gap-1.5 text-xs text-[#b09e8d] hover:text-white bg-[#1a130e] border border-[#4a3424] py-2 px-3.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingBookings ? "animate-spin" : ""}`} />
                  <span>Atualizar</span>
                </button>
              </div>
            </div>

            {/* Lista de Agendamentos */}
            {loadingBookings ? (
              <div className="py-16 text-center text-[#9c8b7c] text-sm flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
                <span className="font-oswald uppercase tracking-wider text-xs">Carregando agenda...</span>
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-12 text-center text-[#9c8b7c] shadow-[2px_2px_0px_#000]">
                <CalendarIcon className="w-10 h-10 mx-auto mb-3 text-[#5a422d]" />
                <p className="font-bold text-white text-base font-oswald uppercase tracking-wide">Nenhum agendamento encontrado</p>
                <p className="text-xs text-[#8c7a6b] mt-1">
                  Não há horários marcados para o filtro selecionado na bancada.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => {
                  const startDate = new Date(b.startTime);
                  const timeFormatted = startDate.toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const dateFormatted = startDate.toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  });
                  const cleanPhone = b.clientPhone.replace(/\D/g, "");
                  const waUrl = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(
                    `Olá ${b.clientName}! Aqui é da barbearia do Wesley sobre o seu agendamento no dia ${dateFormatted} às ${timeFormatted}.`
                  )}`;

                  const isCancelled = b.status === "CANCELLED";
                  const isCompleted = b.status === "COMPLETED";

                  return (
                    <div
                      key={b.id}
                      className={`p-4 sm:p-5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[2px_2px_0px_#000] ${
                        isCancelled
                          ? "bg-[#110d0a]/60 border-[#2d1e15] opacity-50"
                          : isCompleted
                          ? "bg-[#120f0d] border-[#38281d]"
                          : "bg-[#17110d] border-[#443021] hover:border-[#6e4e28]"
                      }`}
                    >
                      {/* Horário e Dados do Cliente */}
                      <div className="flex items-start gap-3.5">
                        <div className="text-center bg-[#0d0a08] border border-[#3d2b1d] p-2.5 min-w-[76px]">
                          <span className="block text-xs text-[#a89582] uppercase font-bold font-oswald">
                            {dateFormatted.slice(0, 5)}
                          </span>
                          <span className="block text-lg font-black text-[#d4af37] mt-0.5 font-oswald">
                            {timeFormatted}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-white text-base font-serif-vintage tracking-wide">{b.clientName}</h3>
                            <span
                              className={`text-[10px] font-black uppercase px-2 py-0.5 border ${
                                isCancelled
                                  ? "bg-[#2b1618] text-[#e07578] border-[#5a2729]"
                                  : isCompleted
                                  ? "bg-[#162128] text-[#74b3d8] border-[#294252]"
                                  : "bg-[#192416] text-[#86c06a] border-[#385628]"
                              }`}
                            >
                              {isCancelled ? "Cancelado" : isCompleted ? "Concluído" : "Confirmado"}
                            </span>
                          </div>

                          <p className="text-xs text-[#e8c872] font-medium mt-0.5">
                            ✂️ {b.service?.name} ({b.service?.duration} min) •{" "}
                            <strong className="text-white font-serif-vintage">
                              {formatCurrency(b.service?.price || 0)}
                            </strong>
                          </p>

                          {/* WhatsApp do Cliente */}
                          <div className="flex items-center gap-3 mt-2 text-xs">
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[#86c06a] hover:text-[#a5e088] font-semibold transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>{maskPhone(b.clientPhone)} (Abrir WhatsApp)</span>
                            </a>
                          </div>

                          {b.notes && (
                            <p className="text-xs text-[#a89582] italic mt-1.5 bg-[#0e0b08] p-1.5 border border-[#2d1e15]">
                              Nota: {b.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Ações (CONCLUIR e CANCELAR com acabamento sóbrio e elegante) */}
                      {!isCancelled && (
                        <div className="flex items-center gap-2.5 self-end sm:self-center">
                          {!isCompleted && (
                            <button
                              onClick={() => handleUpdateBookingStatus(b.id, "COMPLETED")}
                              className="py-2 px-4 text-xs font-oswald uppercase tracking-wider bg-[#182414] hover:bg-[#23331d] text-[#9ed487] border border-[#3e5930] transition-all shadow-[2px_2px_0px_#000] cursor-pointer font-bold"
                            >
                              Concluir
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: "Cancelar Agendamento?",
                                description: `Deseja realmente cancelar o agendamento de "${b.clientName}" marcado para ${timeFormatted}? Essa ação liberará o horário na agenda pública.`,
                                confirmText: "Sim, Cancelar Agendamento",
                                confirmVariant: "danger",
                                onConfirm: () => handleUpdateBookingStatus(b.id, "CANCELLED"),
                              });
                            }}
                            className="py-2 px-4 text-xs font-oswald uppercase tracking-wider bg-[#261416] hover:bg-[#381c1f] text-[#e58a8d] border border-[#5a2529] transition-all shadow-[2px_2px_0px_#000] cursor-pointer font-bold"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* PAINEL INFERIOR DE OCUPAÇÃO & BANCADA (Aproveitando o espaço vazio) */}
            <div className="mt-8 pt-6 border-t-2 border-[#2b1c12] grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Box 1: Encaixe Rápido na Cadeira */}
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-5 shadow-[3px_3px_0px_#000] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-oswald text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#d4af37]" />
                    Encaixe Rápido de Balcão
                  </span>
                  <span className="text-[10px] px-2 py-0.5 bg-[#24170e] text-[#f3d898] border border-[#6b4e2a] font-cinzel font-bold">
                    HOJE
                  </span>
                </div>
                <p className="text-xs text-[#b8aba0] leading-relaxed">
                  Cliente chegou sem agendar? Acesse a página pública para conferir as brechas de horários calculadas em tempo real na bancada.
                </p>
                <Link
                  href="/"
                  target="_blank"
                  className="inline-flex items-center gap-2 text-xs text-[#d4af37] hover:text-[#f8e3a8] font-oswald uppercase font-bold tracking-wider pt-1 hover:underline"
                >
                  <span>Ver horários livres na agenda pública</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Box 2: Indicador de Eficiência */}
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-5 shadow-[3px_3px_0px_#000] space-y-3">
                <span className="font-oswald text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-[#d4af37]" />
                  Ritmo de Cadeira
                </span>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-xs text-[#8f7e70]">Tempo estimado na bancada:</span>
                  <span className="font-oswald text-base font-bold text-[#f3d898]">
                    {stats.confirmed * 35} min
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1 border-t border-[#24170e]">
                  <span className="text-xs text-[#8f7e70]">Ticket médio estimado:</span>
                  <span className="font-serif-vintage text-base font-bold text-white">
                    {stats.confirmed > 0 ? formatCurrency(stats.revenue / stats.confirmed) : "R$ 0,00"}
                  </span>
                </div>
              </div>

              {/* Box 3: Regra de Tolerância e Cancelamento */}
              <div className="bg-[#140f0c] border border-[#3d2b1d] p-5 shadow-[3px_3px_0px_#000] space-y-2.5">
                <span className="font-oswald text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                  Política Ativa da Bancada
                </span>
                <p className="text-xs text-[#b8aba0] leading-relaxed">
                  Cancelamentos automáticos online permitidos com até <strong>2h de antecedência</strong>. Vagas canceladas são reabertas instantaneamente na agenda.
                </p>
                <button
                  onClick={() => setCurrentTab("configuracoes")}
                  className="text-xs text-[#d4af37] hover:text-[#f8e3a8] font-oswald uppercase font-bold tracking-wider pt-1 hover:underline cursor-pointer block text-left"
                >
                  Ajustar tempo mínimo de cancelamento →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= ABA 2: SERVIÇOS ================= */}
        {currentTab === "servicos" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black uppercase text-white font-serif">Catálogo de Serviços</h2>
                <p className="text-xs text-zinc-400">
                  Gerencie os serviços, tempo de cadeira e valores.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingService(null);
                  setServiceForm({
                    name: "",
                    description: "",
                    duration: 30,
                    price: 40,
                    isActive: true,
                  });
                  setIsServiceModalOpen(true);
                }}
                className="flex items-center gap-1.5 py-2 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-wider text-xs shadow-md shadow-red-950/40 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Serviço</span>
              </button>
            </div>

            {loadingServices ? (
              <div className="py-16 text-center text-zinc-500 text-sm">Carregando serviços...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className={`bg-[#121622] border rounded-xl p-4 flex flex-col justify-between transition-colors ${
                      s.isActive ? "border-[#202738]" : "border-zinc-800 opacity-60"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-white text-base leading-snug">{s.name}</h3>
                        <span className="font-extrabold text-amber-400 text-base shrink-0">
                          {formatCurrency(s.price)}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2 mb-3">
                        {s.description || "Sem descrição"}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-400 py-2 border-t border-zinc-800/80">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          {s.duration} min
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.isActive
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {s.isActive ? "Ativo" : "Inativo"}
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800/80">
                        <button
                          onClick={() => {
                            setEditingService(s);
                            setServiceForm({
                              name: s.name,
                              description: s.description || "",
                              duration: s.duration,
                              price: s.price,
                              isActive: s.isActive,
                            });
                            setIsServiceModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteService(s.id)}
                          className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors"
                          title="Excluir ou desativar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Modal de Serviço */}
            {isServiceModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#121622] border-2 border-[#2b354c] rounded-2xl p-6 w-full max-w-md shadow-2xl">
                  <h3 className="text-lg font-black uppercase text-white font-serif mb-4">
                    {editingService ? "Editar Serviço" : "Novo Serviço"}
                  </h3>

                  <form onSubmit={handleSaveService} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1">
                        Nome do Serviço *
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.name}
                        onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                        placeholder="Ex: Barba Terapia na Toalha Quente"
                        className="w-full bg-[#181d28] border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1">
                          Duração (minutos) *
                        </label>
                        <input
                          type="number"
                          required
                          min={5}
                          max={360}
                          value={serviceForm.duration}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              duration: parseInt(e.target.value, 10) || 30,
                            })
                          }
                          className="w-full bg-[#181d28] border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1">
                          Preço (R$) *
                        </label>
                        <input
                          type="number"
                          required
                          step="0.5"
                          min={0}
                          value={serviceForm.price}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              price: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full bg-[#181d28] border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1">
                        Descrição (Opcional)
                      </label>
                      <textarea
                        rows={2}
                        value={serviceForm.description}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, description: e.target.value })
                        }
                        placeholder="Ex: Inclui toalha quente, óleos e navalha..."
                        className="w-full bg-[#181d28] border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="isActiveCheck"
                        checked={serviceForm.isActive}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, isActive: e.target.checked })
                        }
                        className="w-4 h-4 rounded accent-red-600"
                      />
                      <label htmlFor="isActiveCheck" className="text-xs text-zinc-300 cursor-pointer">
                        Serviço ativo para agendamento público
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setIsServiceModalOpen(false)}
                        className="py-2 px-4 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider"
                      >
                        Salvar Serviço
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= ABA 3: DISPONIBILIDADE & BLOQUEIOS ================= */}
        {currentTab === "disponibilidade" && (
          <div className="space-y-8">
            <div className="bg-[#121622] border border-[#222a3d] rounded-xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-lg font-black uppercase text-white font-serif">Horários de Atendimento Semanal</h2>
                  <p className="text-xs text-zinc-400">
                    Defina em quais dias você atende e o horário de abertura e fechamento.
                  </p>
                </div>

                <button
                  onClick={handleSaveWeekSchedule}
                  disabled={savingAvail}
                  className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-wider text-xs shadow-md shadow-red-950/40 transition-all disabled:opacity-50"
                >
                  {savingAvail ? "Salvando..." : "Salvar Horários"}
                </button>
              </div>

              {availSuccessMsg && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{availSuccessMsg}</span>
                </div>
              )}

              {loadingAvail ? (
                <div className="py-8 text-center text-zinc-500 text-sm">Carregando horários...</div>
              ) : (
                <div className="space-y-3">
                  {availabilities.map((day, idx) => (
                    <div
                      key={day.weekday}
                      className={`p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                        day.isActive
                          ? "bg-[#161c29] border-[#222a3d]"
                          : "bg-zinc-900/40 border-zinc-800/50 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-[160px]">
                        <input
                          type="checkbox"
                          id={`day-${day.weekday}`}
                          checked={day.isActive}
                          onChange={(e) => {
                            const updated = [...availabilities];
                            updated[idx].isActive = e.target.checked;
                            setAvailabilities(updated);
                          }}
                          className="w-4 h-4 rounded accent-red-600"
                        />
                        <label
                          htmlFor={`day-${day.weekday}`}
                          className="text-sm font-bold text-white cursor-pointer uppercase tracking-wider font-serif"
                        >
                          {WEEKDAYS[day.weekday]}
                        </label>
                      </div>

                      {day.isActive ? (
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                          <span>Abre:</span>
                          <input
                            type="time"
                            value={day.startTime}
                            onChange={(e) => {
                              const updated = [...availabilities];
                              updated[idx].startTime = e.target.value;
                              setAvailabilities(updated);
                            }}
                            className="bg-[#0e121a] border border-zinc-700 rounded px-2 py-1 text-white text-xs"
                          />
                          <span>Fecha:</span>
                          <input
                            type="time"
                            value={day.endTime}
                            onChange={(e) => {
                              const updated = [...availabilities];
                              updated[idx].endTime = e.target.value;
                              setAvailabilities(updated);
                            }}
                            className="bg-[#0e121a] border border-zinc-700 rounded px-2 py-1 text-white text-xs"
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-500 font-medium italic">
                          Barbearia Fechada / Folga
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bloqueio de Datas Específicas */}
            <div className="bg-[#121622] border border-[#222a3d] rounded-xl p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-lg font-black uppercase text-white font-serif">Bloqueio de Datas Específicas</h2>
                <p className="text-xs text-zinc-400">
                  Bloqueie dias inteiros para feriados, compromissos ou folgas pontuais.
                </p>
              </div>

              <form
                onSubmit={handleAddDateBlock}
                className="flex flex-wrap items-end gap-3 p-4 rounded-xl bg-[#161c29] border border-zinc-800 mb-6"
              >
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Data do Bloqueio *
                  </label>
                  <input
                    type="date"
                    required
                    value={newBlockDate}
                    onChange={(e) => setNewBlockDate(e.target.value)}
                    className="bg-[#0e121a] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Motivo (Opcional)
                  </label>
                  <input
                    type="text"
                    value={newBlockReason}
                    onChange={(e) => setNewBlockReason(e.target.value)}
                    placeholder="Ex: Feriado / Folga"
                    className="w-full bg-[#0e121a] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5"
                >
                  <CalendarX className="w-4 h-4" />
                  <span>Bloquear Data</span>
                </button>
              </form>

              {dateBlocks.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-4">
                  Nenhuma data bloqueada no momento.
                </p>
              ) : (
                <div className="space-y-2">
                  {dateBlocks.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-lg bg-[#151a26] border border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <CalendarX className="w-4 h-4 text-rose-400" />
                        <div>
                          <strong className="text-white font-semibold text-sm">
                            {formatDateToBR(b.date)}
                          </strong>
                          <span className="text-zinc-400 ml-2">({b.reason || "Bloqueado"})</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveDateBlock(b.id)}
                        className="text-xs text-zinc-400 hover:text-rose-400 p-1 transition-colors"
                        title="Remover bloqueio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= ABA 4: REGRAS & SEGURANÇA ================= */}
        {currentTab === "configuracoes" && (
          <div className="space-y-6">
            {/* Header da Aba */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <span>Regras de Negócio & Segurança</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Parâmetros de agendamento automático, proteção anti-spam e controle de sessões.
                </p>
              </div>

              {settingsSuccessMsg && (
                <div className="text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{settingsSuccessMsg}</span>
                </div>
              )}
            </div>

            {loadingSettings ? (
              <div className="flex items-center justify-center py-12 text-zinc-500 gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-amber-500" />
                <span className="text-xs">Carregando configurações...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Coluna 1 & 2: Formulário de Regras de Negócio */}
                <div className="lg:col-span-2 space-y-6">
                  <form
                    onSubmit={handleSaveSettings}
                    className="bg-[#121622] border border-[#222a3d] rounded-2xl p-5 space-y-5"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span>Regras de Agendamento do Cliente</span>
                      </h3>
                      <span className="text-[10px] text-zinc-400 font-mono bg-[#161c2b] px-2 py-0.5 rounded border border-zinc-800">
                        Timezone: America/Sao_Paulo
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Campo 1: Prazo Mínimo de Cancelamento */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-300 block">
                          Prazo Mínimo de Cancelamento
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="72"
                            value={settings.minCancelHours}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                minCancelHours: Math.max(0, parseInt(e.target.value) || 0),
                              })
                            }
                            className="w-full bg-[#0e121a] border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 pr-14"
                          />
                          <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">
                            horas
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 leading-tight">
                          Após esse prazo, o botão de auto-cancelamento do cliente some e ele deve falar no WhatsApp.
                        </p>
                      </div>

                      {/* Campo 2: Buffer entre Atendimentos */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-300 block">
                          Intervalo (Buffer) entre Cortes
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="60"
                            step="5"
                            value={settings.bufferMinutes}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                bufferMinutes: Math.max(0, parseInt(e.target.value) || 0),
                              })
                            }
                            className="w-full bg-[#0e121a] border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 pr-14"
                          />
                          <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">
                            minutos
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 leading-tight">
                          Tempo extra somado a cada serviço para limpeza, desinfecção e descanso antes do próximo cliente.
                        </p>
                      </div>

                      {/* Campo 3: Limite Anti-Spam */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-300 block">
                          Limite de Agendamentos Futuros
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={settings.maxActiveBookingsPerPhone}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                maxActiveBookingsPerPhone: Math.max(1, parseInt(e.target.value) || 1),
                              })
                            }
                            className="w-full bg-[#0e121a] border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 pr-14"
                          />
                          <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">
                            por fone
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 leading-tight">
                          Evita trotes e no-show limitando quantas reservas ativas simultâneas um mesmo número pode ter.
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                      <span className="text-xs text-zinc-400">
                        Alterações são aplicadas imediatamente para todos os novos cálculos de slots.
                      </span>

                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="py-2.5 px-5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-950/30 disabled:opacity-50"
                      >
                        {savingSettings ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        <span>Salvar Parâmetros</span>
                      </button>
                    </div>
                  </form>

                  {/* Painel de Auditoria Recente */}
                  <div className="bg-[#121622] border border-[#222a3d] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                      <div className="flex items-center gap-2">
                        <History className="w-4 h-4 text-zinc-400" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                          Histórico de Auditoria Administrativa
                        </h3>
                      </div>
                      <button
                        onClick={loadAuditLogs}
                        disabled={loadingLogs}
                        className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 transition-colors"
                        title="Recarregar logs"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? "animate-spin text-amber-500" : ""}`} />
                        <span>Atualizar</span>
                      </button>
                    </div>

                    {auditLogs.length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-6">
                        Nenhuma ação administrativa registrada ainda.
                      </p>
                    ) : (
                      <div className="divide-y divide-zinc-800/50 max-h-72 overflow-y-auto pr-1">
                        {auditLogs.map((log) => (
                          <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-amber-400">
                                  {log.action}
                                </span>
                                {log.ip && (
                                  <span className="text-[10px] text-zinc-500 font-mono bg-zinc-900/80 px-1.5 py-0.5 rounded">
                                    IP: {log.ip}
                                  </span>
                                )}
                              </div>
                              {log.details && (
                                <p className="text-zinc-400 text-[11px] leading-relaxed">
                                  {log.details}
                                </p>
                              )}
                            </div>
                            <span className="text-[11px] text-zinc-500 shrink-0 font-mono">
                              {new Date(log.createdAt).toLocaleString("pt-BR", {
                                timeZone: "America/Sao_Paulo",
                                day: "2-digit",
                                month: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Coluna 3: Segurança & Sessões */}
                <div className="space-y-6">
                  {/* Card de Sessão e Revogação (Padrão ObraSync) */}
                  <div className="bg-[#121622] border border-[#222a3d] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Controle de Sessões
                      </h3>
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Se você perdeu o celular ou esqueceu seu login aberto em outro computador, você pode derrubar todas as outras conexões ativas com um clique.
                    </p>

                    <div className="p-3 bg-zinc-950/60 rounded-xl border border-zinc-800/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-zinc-300">
                        <span>Cookie Admin:</span>
                        <span className="text-emerald-400 font-mono text-[11px] bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-800/40">
                          HttpOnly + Secure
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-zinc-300">
                        <span>Validação de Sessão:</span>
                        <span className="text-amber-400 font-mono text-[11px] bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-800/40">
                          tokenVersion atômico
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRevokeSessions}
                      disabled={revokingSessions}
                      className="w-full py-2.5 px-3 rounded-lg bg-rose-950/30 border border-rose-800/60 hover:bg-rose-900/40 text-rose-300 font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {revokingSessions ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-rose-400" />
                      )}
                      <span>Derrubar Outras Sessões</span>
                    </button>
                  </div>

                  {/* Card de Alteração de WhatsApp */}
                  <div className="bg-[#121622] border border-[#222a3d] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Alterar WhatsApp do Barbeiro
                      </h3>
                    </div>

                    {phoneMsg && (
                      <div
                        className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                          phoneMsg.type === "success"
                            ? "bg-emerald-950/40 border border-emerald-800/50 text-emerald-300"
                            : "bg-rose-950/40 border border-rose-800/50 text-rose-300"
                        }`}
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{phoneMsg.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleChangePhone} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1 font-oswald">
                          Novo Número (com DDD)
                        </label>
                        <input
                          type="tel"
                          required
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="Ex: (11) 99999-8888"
                          className="w-full bg-zinc-950/70 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                        />
                        <p className="text-[11px] text-zinc-500 mt-1 leading-tight">
                          Este é o número usado nos links de contato e no botão do WhatsApp do site público.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={changingPhone}
                        className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-emerald-700 to-emerald-800 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                      >
                        {changingPhone ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        <span>Salvar WhatsApp</span>
                      </button>
                    </form>
                  </div>

                  {/* Card de Alteração de Senha Segura */}
                  <div className="bg-[#121622] border border-[#222a3d] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
                      <KeyRound className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Alterar Senha do Barbeiro
                      </h3>
                    </div>

                    {passwordMsg && (
                      <div
                        className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                          passwordMsg.type === "success"
                            ? "bg-emerald-950/40 border border-emerald-800/50 text-emerald-300"
                            : "bg-rose-950/40 border border-rose-800/50 text-rose-300"
                        }`}
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{passwordMsg.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1 font-oswald">
                          Senha Atual
                        </label>
                        <input
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-zinc-950/70 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1 font-oswald">
                          Nova Senha
                        </label>
                        <input
                          type="password"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="w-full bg-zinc-950/70 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1 font-oswald">
                          Confirmar Nova Senha
                        </label>
                        <input
                          type="password"
                          required
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="Repita a nova senha"
                          className="w-full bg-zinc-950/70 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={changingPassword}
                        className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                      >
                        {changingPassword ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        <span>Salvar Nova Senha</span>
                      </button>
                    </form>
                  </div>

                  {/* Card de Informações de Rigor de Produção */}
                  <div className="bg-[#121622] border border-[#222a3d] rounded-2xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Proteções Ativas</span>
                    </h3>

                    <ul className="space-y-2 text-xs text-zinc-400">
                      <li className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span><strong>Rate Limiter Ativo:</strong> Protege a rota pública contra ataques de flooding e bots.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span><strong>Transações Atômicas:</strong> Verificação de conflito no banco via Prisma Transaction contra race conditions.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span><strong>Soft Delete de Serviços:</strong> Preserva histórico e integridade financeira se um serviço tiver reservas.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span><strong>Timezone Fixo:</strong> Horários ancorados em America/Sao_Paulo independentemente de onde o servidor estiver hospedado.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
