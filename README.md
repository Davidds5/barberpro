# 💈 BarberPro — Sistema de Agendamento Profissional (Barbearia Wesley)

Plataforma SaaS Single-Tenant de agendamento online de alto padrão para barbearia individual e profissionais da beleza, desenvolvida com **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM** e **PostgreSQL**.

---

## ✂️ Informações do Estabelecimento (Produção)

- **Profissional / Barbeiro:** Wesley
- **WhatsApp de Contato:** `(11) 99999-8888` (`11999998888`)
- **Endereço:** Av. Principal, 1000 - Centro, São Paulo - SP
- **Slogan:** *"Estilo, precisão e o melhor corte para o seu dia a dia."*
- **Timezone:** `America/Sao_Paulo` (GMT-3)

---

## 🚀 Guia de Deploy em Produção (Vercel / Render)

### 1. Banco de Dados PostgreSQL Gerenciado (Neon / Supabase / Render Postgres)
Crie um banco PostgreSQL gerenciado no Neon (recomendado) ou Supabase e obtenha a connection string no formato:
```env
DATABASE_URL="postgresql://usuario:senha@ep-xyz-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

### 2. Variáveis de Ambiente de Produção

Configure as seguintes variáveis no painel da plataforma de deploy (Vercel ou Render):

| Variável | Descrição | Exemplo |
|---|---|---|
| `DATABASE_URL` | String de conexão PostgreSQL com SSL | `postgresql://...` |
| `JWT_SECRET` | Chave secreta forte e única de produção | `gerar_com_crypto_random_64_chars` |
| `INITIAL_ADMIN_EMAIL` | E-mail de login administrativo | `admin@barberpro.com` ou e-mail pessoal |
| `INITIAL_ADMIN_PASSWORD` | Senha inicial segura (gerada automaticamente se omitida) | `SenhaSegura123!` |
| `INITIAL_BARBER_PHONE` | Telefone WhatsApp do barbeiro | `11999998888` |
| `INITIAL_BARBER_NAME` | Nome do profissional | `Wesley` |
| `NEXT_PUBLIC_BARBER_PHONE` | Telefone de contato exibido no site | `(11) 99999-8888` |
| `NEXT_PUBLIC_BARBER_ADDRESS` | Endereço exibido no site e SEO | `Av. Principal, 1000 - Centro, São Paulo` |
| `NEXT_PUBLIC_APP_NAME` | Nome de exibição da aplicação | `BarberPro` |

### 3. Deploy na Vercel (Recomendado)

1. Crie o repositório no GitHub:
   ```bash
   git remote add origin https://github.com/Davidds5/barberpro.git
   git branch -M main
   git push -u origin main
   ```
2. Importe o projeto no [Vercel Dashboard](https://vercel.com/new).
3. Adicione as variáveis de ambiente acima.
4. O build da Vercel executará `prisma generate` via postinstall e `next build`.
5. Execute a migração e o seed contra o banco de produção:
   ```bash
   npx prisma migrate deploy
   npx tsx prisma/seed.ts
   ```

### 4. Deploy no Render (Alternativa - Padrão ObraSync)

1. Crie um novo **Web Service** no Render conectado ao repositório.
2. Configure:
   - **Environment:** Node
   - **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy && npx tsx prisma/seed.ts && npm run build`
   - **Start Command:** `npm run start`
3. Adicione as variáveis de ambiente.

---

## 🔒 Segurança e Regras de Negócio (Padrão ObraSync)

- **Autenticação Segura:** Senhas criptografadas com Bcrypt (salt 10) e tokens JWT com assinatura criptográfica (`jose`).
- **Revogação Instantânea (`tokenVersion`):** Qualquer alteração de senha invalida imediatamente todos os tokens emitidos anteriormente.
- **Cancelamento Self-Service:** Link único por agendamento (`/cancelar/[code]`) respeitando o prazo de tolerância (`minCancelHours = 2h`).
- **Proteção Anti-Spam / Anti-Flooding:** Limite de 2 agendamentos ativos futuros por número de telefone.
- **Buffer de Intervalo:** Suporte a intervalos de descanso configuráveis entre atendimentos (`bufferMinutes`).

---

## 📋 Checklist de Homologação com o Barbeiro Wesley

1. **📱 Teste Mobile de Agendamento:** Enviar link no WhatsApp do Wesley para agendar um serviço como cliente.
2. **🔄 Teste de Cancelamento:** Clicar no link de cancelamento gerado no comprovante e verificar se o horário é liberado.
3. **🛡️ Teste Anti-Spam:** Tentar agendar 3 horários futuros com o mesmo número e verificar o bloqueio amigável.
4. **⚙️ Acesso ao Painel `/admin`:**
   - Conferir serviços, preços e durações.
   - Ajustar horário de expediente (Seg a Sáb).
   - Testar bloqueio de folga/feriado.
   - Realizar a primeira troca de senha em **Regras & Segurança**.
