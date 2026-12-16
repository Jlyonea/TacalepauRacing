import { NavLink, Outlet } from 'react-router-dom';
import { RequireAdmin } from '../../auth/guards';
import { ADMIN_NAV } from './navigation';

export function AdminLayout() {
  return (
	<RequireAdmin>
	  <div className="container py-4 admin-shell">
		<div className="row g-4">
		  <aside className="col-lg-3">
			<nav className="admin-nav" aria-label="Menu do admin">
			  <p className="admin-nav-title">Administração</p>
			  {ADMIN_NAV.map((item) => (
				<NavLink
				  key={item.to}
				  to={item.to}
				  end={item.to === '/admin'}
				  className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
				>
				  {item.label}
				</NavLink>
			  ))}
			</nav>
		  </aside>
		  <section className="col-lg-9">
			<Outlet />
		  </section>
		</div>
	  </div>
	</RequireAdmin>
  );
}
