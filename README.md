# BarberPro — Sistema de Agendamento Online (Barbearia do Guga)

> **Problema:** barbearias locais perdem agendamentos e sofrem com horários duplicados quando toda a marcação depende de troca manual de mensagens no WhatsApp durante os atendimentos.
>
> **Solução:** sistema web Full Stack em produção feito sob medida para a **Barbearia do Guga**, onde clientes escolhem serviço e horário disponível em tempo real sem precisar criar conta, recebem comprovante instantâneo e podem cancelar de forma autônoma dentro da regra de antecedência.

- **Aplicação em produção (cliente ativo):** https://barbearia-guga.vercel.app

---

## Stack & Arquitetura

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Node.js (Next.js Route Handlers), Prisma ORM, PostgreSQL (Neon), Zod
- **Segurança:** Autenticação JWT (`jose`) + `bcryptjs`, revogação de sessão por `tokenVersion`, rate limit no login e proteção anti-spam por telefone
- **Infra & CI:** Vercel + GitHub Actions (`lint` e `tsc --noEmit`)

---

## Funcionalidades Entregues

- **Agendamento público sem login:** cálculo dinâmico de horários livres considerando duração do serviço, expediente, bloqueios de folga e buffer entre atendimentos.
- **Prevenção de conflito de horário:** validação transacional para evitar *double-booking* em requisições simultâneas.
- **Cancelamento self-service:** link único `/cancelar/[code]` respeitando o prazo mínimo configurável.
- **Painel administrativo (`/admin`):** gestão de serviços, preços, horários, bloqueios de agenda e WhatsApp do barbeiro.

---

## Decisões Técnicas

1. **Zero atrito no mobile:** o cliente agenda em poucos toques sem cadastro, pois a maior parte do tráfego vem de link na bio do Instagram e WhatsApp.
2. **Proteção contra abuso sem atrapalhar clientes reais:** limite de agendamentos futuros ativos por número de telefone e rate limit na rota de login administrativo.
3. **Revogação imediata de sessões:** incremento de `tokenVersion` na troca de senha invalida tokens antigos instantaneamente.

---

## Como Rodar Localmente

```bash
# 1. Clone e instale as dependências
git clone https://github.com/Davidds5/barberpro.git
cd barberpro
npm install

# 2. Configure o ambiente
cp .env.example .env

# 3. Banco de dados e servidor local
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Acesse `http://localhost:3000`.
