import { Outlet } from 'react-router-dom';
import { supabase, NOT_CONFIGURED_MESSAGE } from '../../lib/supabase';
import { ScrollToTop } from './ScrollToTop';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function SiteLayout() {
  return (
	<div className="site-shell">
	  <ScrollToTop />
	  <SiteHeader />
	  {!supabase && (
		<div className="alert alert-warning rounded-0 mb-0 text-center small" role="alert">
		  {NOT_CONFIGURED_MESSAGE}
		</div>
	  )}
	  <main className="site-main">
		<Outlet />
	  </main>
	  <SiteFooter />
	</div>
  );
}
