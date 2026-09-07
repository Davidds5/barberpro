# CONTEXT: BarberPro Domain Model

Glossário ubíquo e conceitos centrais do sistema de agendamento para cabeleireiro/barbearia individual (single-tenant).

## Termos Canônicos

- **Barber (Profissional/Cabeleireiro)**: O dono da agenda. Usuário único autenticado que configura serviços, horários de trabalho e bloqueios de agenda.
- **Client (Cliente)**: Usuário final que agenda horários. Não precisa de conta, e-mail nem login. É identificado por Nome e Telefone/WhatsApp.
- **Service (Serviço)**: Procedimento oferecido (ex: Corte Degradê, Barba Terapia). Possui nome, descrição, duração em minutos e preço em R$.
- **Availability (Disponibilidade Semanal)**: Grade padrão de trabalho do profissional, definida por dia da semana (0 a 6) com horário de início (`startTime`) e término (`endTime`).
- **DateBlock (Bloqueio de Data)**: Fechamento excepcional de uma data inteira (ex: feriado, folga manual, consulta médica), impedindo qualquer agendamento naquele dia.
- **TimeSlot (Slot de Horário)**: Intervalo de tempo computado pelo `ScheduleEngine` (ex: `09:30`). Pode estar disponível (`available: true`) ou indisponível por estar no passado (`past`), já ocupado (`booked`) ou com tempo insuficiente até o término do expediente (`insufficient_time`).
- **Booking (Agendamento)**: Reserva confirmada de um serviço em data e horário específicos.
- **BookingStatus (Status do Agendamento)**:
  - `CONFIRMED`: Agendamento ativo confirmado.
  - `COMPLETED`: Serviço executado pelo profissional.
  - `CANCELLED`: Horário cancelado pelo barbeiro ou cliente, liberando o slot imediatamente para novas reservas.
- **Overlap (Sobreposição / Conflito)**: Interseção matemática entre dois intervalos `[startA, endA)` e `[startB, endB)`. O sistema garante zero double-booking tanto no cálculo de slots quanto na persistência transacional.
