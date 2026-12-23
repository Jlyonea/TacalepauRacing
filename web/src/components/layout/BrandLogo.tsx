import { Link } from 'react-router-dom';

/** Official championship logo. */
export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
	<Link to="/" className={`brand-logo${compact ? ' is-compact' : ''}`} aria-label="Tacalepau Racing - início">
	  <img className="brand-logo-image" src="/tacalepau-logo.png" alt="" />
	  <span className="brand-logo-text">
		Tacalepau<span className="brand-logo-accent">Racing</span>
	  </span>
	</Link>
  );
}
