// TODO: substituir por feedbacks reais — via banco de dados ou avaliações de clientes

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  initials: string;
  text: string;
  service: string;
  stars: 1 | 2 | 3 | 4 | 5;
  avatarColor: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Lucas Mendes",
    role: "Cliente Frequente (São Paulo)",
    initials: "LM",
    service: "Corte Tradicional / Degradê",
    text: "O degradê do Guga é outro nível de acabamento. O pezinho fica desenhado com perfeição milimétrica e a pontualidade é britânica: chego no horário marcado e não perco nem 1 minuto esperando em fila.",
    stars: 5,
    avatarColor: "#5c381e",
  },
  {
    id: "2",
    name: "Rafael Santana",
    role: "Advogado",
    initials: "RS",
    service: "Barba Terapia Premium",
    text: "A toalha quente com óleos essenciais é uma experiência que todo homem deveria viver. Minha pele é muito sensível e antes de conhecer a barbearia eu sempre tinha foliculite. Hoje a barba fica impecável e a pele hidratada.",
    stars: 5,
    avatarColor: "#7c4c2a",
  },
  {
    id: "3",
    name: "Bruno Toledo",
    role: "Empresário",
    initials: "BT",
    service: "Combo Completo: Cabelo + Barba",
    text: "Agendar online pelo celular em 30 segundos sem precisar criar conta ou baixar app é bom demais. O lembrete no WhatsApp me ajuda muito na correria do dia a dia. Atendimento impecável!",
    stars: 5,
    avatarColor: "#3d1419",
  },
  {
    id: "4",
    name: "André Ferreira",
    role: "Engenheiro de Software",
    initials: "AF",
    service: "Corte Degradê & Acabamento",
    text: "Ambiente sensacional, poltronas retrô super confortáveis e café espresso de cortesia. Além disso, o sistema de agendamento é ultra rápido e confiável. Recomendo de olhos fechados.",
    stars: 5,
    avatarColor: "#2a180d",
  },
  {
    id: "5",
    name: "Thiago Oliveira",
    role: "Consultor de Vendas",
    initials: "TO",
    service: "Combo Completo",
    text: "Corte moderno sem perder a essência da barbearia clássica. O cuidado com a higienização dos instrumentos e o navalhete descartável dão total tranquilidade. Vale cada centavo.",
    stars: 5,
    avatarColor: "#685023",
  },
  {
    id: "6",
    name: "Carlos Eduardo",
    role: "Arquiteto",
    initials: "CE",
    service: "Barba Terapia & Alinhamento",
    text: "Pontualidade rara em barbearia. É o único lugar onde eu sei que se agendei às 15:00, às 15:00 estou na cadeira. O acabamento da barba na navalha com toalha quente é impecável.",
    stars: 5,
    avatarColor: "#4a3625",
  },
];
