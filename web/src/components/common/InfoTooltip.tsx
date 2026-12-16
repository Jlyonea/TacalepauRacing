import { useId } from 'react';

/** Small "i" button that shows the text on hover and keyboard focus. */
export function InfoTooltip({ text, label = 'Mais informações' }: { text: string; label?: string }) {
  const id = useId();
  return (
	<span className="info-tooltip">
	  <button type="button" className="info-tooltip-trigger" aria-label={label} aria-describedby={id}>
		i
	  </button>
	  <span id={id} role="tooltip" className="info-tooltip-bubble">
		{text}
	  </span>
	</span>
  );
}
