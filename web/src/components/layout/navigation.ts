export interface NavItem {
  to: string;
  label: string;
  description: string;
}

/** Public pages, in menu order (the home page also uses this list for its shortcuts). */
export const PUBLIC_NAV: NavItem[] = [
  { to: '/quem-somos', label: 'Quem somos', description: 'História, como funciona e categorias.' },
  { to: '/classificacoes', label: 'Classificações', description: 'Pontuação por temporada e categoria.' },
  { to: '/calendario', label: 'Calendário', description: 'Datas e horários de todas as etapas.' },
  { to: '/transmissoes', label: 'Transmissões', description: 'Assista às etapas que já aconteceram.' },
  { to: '/fotos', label: 'Fotos', description: 'Álbuns por temporada e etapa.' },
  { to: '/regulamento', label: 'Regulamento', description: 'Regras oficiais do campeonato.' },
  { to: '/calculadora', label: 'Calculadora', description: 'Simule a última etapa e descubra o campeão.' },
  { to: '/patrocinadores', label: 'Patrocinadores', description: 'Quem acelera junto com a gente.' },
  { to: '/contato', label: 'Contato', description: 'Fale com a organização.' },
];

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Painel', description: 'Visão geral e avisos.' },
  { to: '/admin/temporadas', label: 'Temporadas', description: 'Temporada atual e descarte.' },
  { to: '/admin/pontuacao', label: 'Pontos por posição', description: 'Tabela de pontos da temporada.' },
  { to: '/admin/pilotos', label: 'Pilotos', description: 'Pilotos por categoria em cada temporada.' },
  { to: '/admin/etapas', label: 'Etapas', description: 'Etapas e calendário.' },
  { to: '/admin/resultados', label: 'Resultados', description: 'Pontos, pole e volta mais rápida por etapa.' },
  { to: '/admin/patrocinadores', label: 'Patrocinadores', description: 'Logos e links dos patrocinadores.' },
  { to: '/admin/transmissoes', label: 'Transmissões', description: 'Links das transmissões.' },
  { to: '/admin/fotos', label: 'Fotos', description: 'Links dos álbuns no Drive.' },
  { to: '/admin/regulamento', label: 'Regulamento', description: 'PDF do regulamento.' },
];
