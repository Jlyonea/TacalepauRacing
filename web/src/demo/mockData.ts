import type {
  Broadcast,
  Category,
  PhotoAlbum,
  PointsTableRow,
  Regulation,
  Season,
  SeasonEntry,
  Sponsor,
  Stage,
  StageResult,
} from '../api/types';

export const DEMO_SEASON: Season = {
  id: 1,
  year: 2026,
  name: 'Temporada 2026',
  is_current: true,
  discard_enabled: true,
};

export const DEMO_CATEGORIES: Category[] = [
  { id: 1, slug: 'pro', name: 'Pro', sort_order: 1 },
  { id: 2, slug: 'light', name: 'Light', sort_order: 2 },
  { id: 3, slug: 'pesados', name: 'Pesados', sort_order: 3 },
  { id: 4, slug: 'rookie', name: 'Rookie', sort_order: 4 },
];

const demoDrivers = [
  { name: 'Gustavo Poladian', kartNumber: 20, totalPoints: 127 },
  { name: 'Piter Miranda', kartNumber: 30, totalPoints: 126 },
  { name: 'Luis Aranha', kartNumber: 40, totalPoints: 105 },
  { name: 'Allysson Machado', kartNumber: 60, totalPoints: 101 },
  { name: 'Paulo Cardoso', kartNumber: 70, totalPoints: 81 },
  { name: 'João Yonéa', kartNumber: 80, totalPoints: 77 },
  { name: 'Elias Dias', kartNumber: 12, totalPoints: 62 },
  { name: 'Vinicius Beltrame', kartNumber: 9, totalPoints: 51 },
  { name: 'Fabiano Gomes', kartNumber: 15, totalPoints: 46 },
  { name: 'Fabio Weihmayr', kartNumber: 19, totalPoints: 42 },
  { name: 'Rafael Nitai', kartNumber: 16, totalPoints: 38 },
  { name: 'Robert Straub', kartNumber: 11, totalPoints: 36 },
] as const;

export const DEMO_ENTRIES: SeasonEntry[] = demoDrivers.map((driver, index) => ({
  id: index + 1,
  season_id: DEMO_SEASON.id,
  category_id: 1,
  driver_id: index + 1,
  kart_number: driver.kartNumber,
  driver: { id: index + 1, full_name: driver.name, nickname: null },
}));

export const DEMO_STAGES: Stage[] = [
  ['Abertura', '2026-02-15T13:00:00-03:00'],
  ['Desafio do Grid', '2026-03-15T13:00:00-03:00'],
  ['Corrida Noturna', '2026-04-19T18:00:00-03:00'],
  ['Duelo de Equipes', '2026-05-17T13:00:00-03:00'],
  ['Meio da Temporada', '2026-06-21T13:00:00-03:00'],
  ['Etapa 6', '2026-07-19T13:00:00-03:00'],
  ['Etapa 7', '2026-08-16T13:00:00-03:00'],
  ['Etapa 8', '2026-09-20T13:00:00-03:00'],
  ['Etapa 9', '2026-10-18T13:00:00-03:00'],
  ['Etapa 10 - Final', '2026-11-22T13:00:00-03:00'],
].map(([name, startsAt], index) => ({
  id: index + 1,
  season_id: DEMO_SEASON.id,
  stage_number: index + 1,
  name,
  track: 'Kartódromo Tacalepau (demonstração)',
  starts_at: startsAt,
  notes: '',
}));

export const DEMO_POINTS_TABLE: PointsTableRow[] = [30, 26, 23, 20, 18, 16, 14, 12, 10, 8, 6, 4].map((points, index) => ({
  season_id: DEMO_SEASON.id,
  position: index + 1,
  points,
}));

const bonusByDriver = [
  [9],
  [5],
  [7],
  [8],
  [4],
  [6],
  [2],
  [3],
  [],
  [],
  [],
  [],
] as const;

export const DEMO_RESULTS: StageResult[] = demoDrivers.flatMap((driver, driverIndex) => {
  const bonusStages = new Set<number>(bonusByDriver[driverIndex]);
  const positionPoints = Array.from({ length: DEMO_STAGES.length }, () => 4);
  const discardedStage = driverIndex % DEMO_STAGES.length;
  const scoredStages = positionPoints.map((_, index) => index).filter((index) => index !== discardedStage);
  let remaining = driver.totalPoints + 4 - bonusStages.size - positionPoints.reduce((sum, points) => sum + points, 0);
  let scoreIndex = driverIndex % scoredStages.length;

  while (remaining > 0) {
	positionPoints[scoredStages[scoreIndex]] += 1;
	remaining -= 1;
	scoreIndex = (scoreIndex + 1) % scoredStages.length;
  }

  return DEMO_STAGES.map((stage, index) => ({
	id: driverIndex * DEMO_STAGES.length + index + 1,
	stage_id: stage.id,
	entry_id: driverIndex + 1,
	position: ((driverIndex + index) % demoDrivers.length) + 1,
	position_points: positionPoints[index],
	pole: bonusStages.has(index) && driverIndex % 2 === 0,
	fastest_lap: bonusStages.has(index) && driverIndex % 2 === 1,
  }));
});

export const DEMO_SPONSORS: Sponsor[] = [
  {
	id: 1,
	name: 'Apex Racing (exemplo)',
	logo_path: null,
	website_url: null,
	description: 'Parceiro demonstrativo do campeonato.',
	sort_order: 1,
	show_on_home: true,
  },
  {
	id: 2,
	name: 'Grid 47 (exemplo)',
	logo_path: null,
	website_url: null,
	description: 'Marca ilustrativa para a apresentação do site.',
	sort_order: 2,
	show_on_home: true,
  },
  {
	id: 3,
	name: 'Box Racing (exemplo)',
	logo_path: null,
	website_url: null,
	description: 'Espaço reservado para um patrocinador do campeonato.',
	sort_order: 3,
	show_on_home: false,
  },
];

export const DEMO_BROADCASTS: Broadcast[] = DEMO_STAGES.slice(5).map((stage) => ({
  id: stage.id,
  season_id: DEMO_SEASON.id,
  stage_id: stage.id,
  title: `Replay da Etapa ${stage.stage_number} - Temporada 2026`,
  url: `https://www.youtube.com/results?search_query=Tacalepau+Racing+Etapa+${stage.stage_number}`,
  broadcast_date: stage.starts_at?.slice(0, 10) ?? null,
}));

export const DEMO_PHOTO_ALBUMS: PhotoAlbum[] = [
  { id: 1, season_id: DEMO_SEASON.id, stage_id: 10, title: 'Fotos da Etapa 10 - Final', url: 'https://www.google.com/search?q=Tacalepau+Racing+Etapa+10+fotos' },
  { id: 2, season_id: DEMO_SEASON.id, stage_id: 8, title: 'Fotos da Etapa 8', url: 'https://www.google.com/search?q=Tacalepau+Racing+Etapa+8+fotos' },
  { id: 3, season_id: DEMO_SEASON.id, stage_id: null, title: 'Galeria da Temporada 2026', url: 'https://www.google.com/search?q=Tacalepau+Racing+fotos+2026' },
];

export const DEMO_REGULATIONS: Regulation[] = [];
