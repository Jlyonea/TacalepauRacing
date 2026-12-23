import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAsync } from './useAsync';

describe('useAsync', () => {
  it('captures synchronous loader errors', async () => {
	const { result } = renderHook(() =>
	  useAsync<string>(() => {
		throw new Error('Supabase não configurado');
	  }, []),
	);

	await waitFor(() => {
	  expect(result.current.loading).toBe(false);
	});
	expect(result.current.error).toBe('Supabase não configurado');
  });
});
