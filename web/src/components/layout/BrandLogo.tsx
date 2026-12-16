import { Link } from 'react-router-dom';

/** Text logo until the official logo file is available. */
export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
	<Link to="/" className={`brand-logo${compact ? ' is-compact' : ''}`} aria-label="Tacalepau Racing - início">
	  <span className="brand-logo-mark" aria-hidden="true">
		T
	  </span>
	  <span className="brand-logo-text">
		Tacalepau<span className="brand-logo-accent">Racing</span>
	  </span>
	</Link>
  );
}
