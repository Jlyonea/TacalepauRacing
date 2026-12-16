import type { Sponsor } from '../../api/types';
import { safeExternalUrl } from '../../domain/format';
import { publicFileUrl } from '../../lib/supabase';

export function SponsorCard({ sponsor, showDescription = false }: { sponsor: Sponsor; showDescription?: boolean }) {
  const logo = publicFileUrl(sponsor.logo_path);
  const website = safeExternalUrl(sponsor.website_url);
  const content = (
	<>
	  <div className="sponsor-logo">
		{logo ? <img src={logo} alt={sponsor.name} loading="lazy" /> : <span className="sponsor-logo-fallback">{sponsor.name}</span>}
	  </div>
	  <div className="sponsor-body">
		<span className="sponsor-name">{sponsor.name}</span>
		{showDescription && sponsor.description && <p className="sponsor-description">{sponsor.description}</p>}
	  </div>
	</>
  );

  return website ? (
	<a className="sponsor-card" href={website} target="_blank" rel="noopener noreferrer">
	  {content}
	</a>
  ) : (
	<div className="sponsor-card">{content}</div>
  );
}
