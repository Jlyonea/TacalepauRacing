import { useEffect } from 'react';
import { CHAMPIONSHIP_NAME } from '../config';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
	document.title = title ? `${title} - ${CHAMPIONSHIP_NAME}` : CHAMPIONSHIP_NAME;
  }, [title]);
}
