import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/guards';
import { AdminLayout } from './components/layout/AdminLayout';
import { SiteLayout } from './components/layout/SiteLayout';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { CalendarPage } from './pages/CalendarPage';
import { ChampionCalculatorPage } from './pages/ChampionCalculatorPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { MediaPage } from './pages/MediaPage';
import { RegulationPage } from './pages/RegulationPage';
import { SignUpPage } from './pages/SignUpPage';
import { SponsorsPage } from './pages/SponsorsPage';
import { StandingsPage } from './pages/StandingsPage';
import { AdminBroadcastsPage } from './pages/admin/AdminBroadcastsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminDriversPage } from './pages/admin/AdminDriversPage';
import { AdminPhotosPage } from './pages/admin/AdminPhotosPage';
import { AdminPointsTablePage } from './pages/admin/AdminPointsTablePage';
import { AdminRegulationsPage } from './pages/admin/AdminRegulationsPage';
import { AdminResultsPage } from './pages/admin/AdminResultsPage';
import { AdminSeasonsPage } from './pages/admin/AdminSeasonsPage';
import { AdminSponsorsPage } from './pages/admin/AdminSponsorsPage';
import { AdminStagesPage } from './pages/admin/AdminStagesPage';

export function App() {
  return (
	<Routes>
	  <Route element={<SiteLayout />}>
		<Route index element={<HomePage />} />
		<Route path="quem-somos" element={<AboutPage />} />
		<Route path="classificacoes" element={<StandingsPage />} />
		<Route path="calendario" element={<CalendarPage />} />
		<Route path="midia" element={<MediaPage />} />
		<Route path="transmissoes" element={<Navigate to="/midia?aba=transmissoes" replace />} />
		<Route path="fotos" element={<Navigate to="/midia?aba=fotos" replace />} />
		<Route path="regulamento" element={<RegulationPage />} />
		<Route path="calculadora" element={<ChampionCalculatorPage />} />
		<Route path="patrocinadores" element={<SponsorsPage />} />
		<Route path="contato" element={<ContactPage />} />
		<Route path="cadastro" element={<SignUpPage />} />
		<Route path="entrar" element={<LoginPage />} />
		<Route
		  path="minha-conta"
		  element={
			<RequireAuth>
			  <AccountPage />
			</RequireAuth>
		  }
		/>
		<Route path="admin" element={<AdminLayout />}>
		  <Route index element={<AdminDashboardPage />} />
		  <Route path="temporadas" element={<AdminSeasonsPage />} />
		  <Route path="pontuacao" element={<AdminPointsTablePage />} />
		  <Route path="pilotos" element={<AdminDriversPage />} />
		  <Route path="etapas" element={<AdminStagesPage />} />
		  <Route path="resultados" element={<AdminResultsPage />} />
		  <Route path="patrocinadores" element={<AdminSponsorsPage />} />
		  <Route path="transmissoes" element={<AdminBroadcastsPage />} />
		  <Route path="fotos" element={<AdminPhotosPage />} />
		  <Route path="regulamento" element={<AdminRegulationsPage />} />
		</Route>
		<Route path="*" element={<NotFoundPage />} />
	  </Route>
	</Routes>
  );
}
