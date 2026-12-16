/**
 * Texts of the "Quem somos" page and of the home page.
 * Provisional copy: replace with the championship's official texts.
 */

export interface CategoryInfo {
  slug: string;
  name: string;
  description: string;
}

export const ABOUT_SUMMARY =
  'O Tacalepau Racing é um campeonato de kart rental que reúne pilotos de todos os níveis em etapas disputadas, ' +
  'organizadas e com pontuação transparente.';

export const ABOUT_CHAMPIONSHIP = [
  'O Tacalepau Racing é um campeonato de kart rental: os karts são do kartódromo e são sorteados entre os pilotos, ' +
	'então o que faz a diferença é a pilotagem.',
  'A temporada é dividida em etapas ao longo do ano, com classificação por categoria e premiação para os campeões.',
];

export const ABOUT_HISTORY = [
  'Conte aqui a história do campeonato: como surgiu, quem são os organizadores e os principais marcos de cada temporada.',
];

export const HOW_IT_WORKS = [
  { title: 'Etapas', text: 'Cada etapa tem treino/classificação e corrida, com data e horário publicados no calendário.' },
  {
	title: 'Pontuação',
	text: 'Os pilotos pontuam pela posição de chegada, conforme a tabela de pontos da temporada. Pole position e volta mais rápida valem +1 ponto cada.',
  },
  {
	title: 'Descarte',
	text: 'Quando a temporada tem descarte, a etapa com menor pontuação de posição de cada piloto é descartada no cálculo final. Os pontos de pole e volta mais rápida continuam valendo.',
  },
  { title: 'Regulamento', text: 'Todas as regras estão no regulamento oficial, disponível para leitura e download no site.' },
];

export const CATEGORIES_INFO: CategoryInfo[] = [
  { slug: 'pro', name: 'Pro', description: 'Para os pilotos mais experientes e rápidos do grid.' },
  { slug: 'light', name: 'Light', description: 'Para pilotos com peso mais baixo, equilibrando a disputa.' },
  { slug: 'pesados', name: 'Pesados', description: 'Para pilotos com peso mais alto, equilibrando a disputa.' },
  { slug: 'rookie', name: 'Rookie', description: 'Para quem está começando no campeonato.' },
];

export const GENERAL_INFO = [
  { title: 'Kart rental', text: 'Karts do kartódromo, sorteados entre os pilotos.' },
  { title: '4 categorias', text: 'Pro, Light, Pesados e Rookie.' },
  { title: 'Pontuação aberta', text: 'Classificação atualizada após cada etapa.' },
];
