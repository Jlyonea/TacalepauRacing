import { useId } from 'react';
import type { Season } from '../../api/types';

interface SeasonSelectProps {
  seasons: readonly Season[];
  value: number | null;
  onChange: (seasonId: number) => void;
  label?: string;
}

export function SeasonSelect({ seasons, value, onChange, label = 'Temporada' }: SeasonSelectProps) {
  const id = useId();
  if (seasons.length === 0) {
	return null;
  }
  return (
	<div className="season-select">
	  <label htmlFor={id} className="form-label small text-secondary mb-1">
		{label}
	  </label>
	  <select id={id} className="form-select" value={value ?? ''} onChange={(event) => onChange(Number(event.target.value))}>
		{seasons.map((season) => (
		  <option key={season.id} value={season.id}>
			{season.name}
			{season.is_current ? ' (atual)' : ''}
		  </option>
		))}
	  </select>
	</div>
  );
}
