import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { BrandLogo } from './BrandLogo';
import { PUBLIC_NAV } from './navigation';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { session, isAdmin, signOut } = useAuth();

  useEffect(() => {
	setOpen(false);
  }, [location.pathname]);

  async function handleSignOut() {
	await signOut();
	navigate('/');
  }

  const linkClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

  return (
	<header className="site-header">
	  <nav className="navbar navbar-expand-xl navbar-dark" aria-label="Menu principal">
		<div className="container">
		  <BrandLogo />
		  <button
			className="navbar-toggler"
			type="button"
			aria-controls="main-menu"
			aria-expanded={open}
			aria-label="Abrir menu"
			onClick={() => setOpen((value) => !value)}
		  >
			<span className="navbar-toggler-icon" />
		  </button>
		  <div id="main-menu" className={`collapse navbar-collapse${open ? ' show' : ''}`}>
			<ul className="navbar-nav mx-auto">
			  <li className="nav-item">
				<NavLink to="/" end className={linkClass}>
				  Home
				</NavLink>
			  </li>
			  {PUBLIC_NAV.map((item) => (
				<li key={item.to} className="nav-item">
				  <NavLink to={item.to} className={linkClass}>
					{item.label}
				  </NavLink>
				</li>
			  ))}
			</ul>
			<div className="header-account d-flex flex-wrap gap-2">
			  {session ? (
				<>
				  {isAdmin && (
					<NavLink to="/admin" className="btn btn-sm btn-brand">
					  Admin
					</NavLink>
				  )}
				  <NavLink to="/minha-conta" className="btn btn-sm btn-outline-light">
					Minha conta
				  </NavLink>
				  <button type="button" className="btn btn-sm btn-link link-light" onClick={handleSignOut}>
					Sair
				  </button>
				</>
			  ) : (
				<>
				  <NavLink to="/entrar" className="btn btn-sm btn-outline-light">
					Entrar
				  </NavLink>
				  <NavLink to="/cadastro" className="btn btn-sm btn-brand">
					Criar conta
				  </NavLink>
				</>
			  )}
			</div>
		  </div>
		</div>
	  </nav>
	</header>
  );
}
