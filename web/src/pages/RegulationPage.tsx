import { useState } from 'react';
import { listRegulations } from '../api/content';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { useAsync } from '../hooks/useAsync';
import { publicFileUrl } from '../lib/supabase';

export function RegulationPage() {
  const { data, error, loading } = useAsync(listRegulations, []);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = data?.find((item) => item.id === selectedId) ?? data?.[0] ?? null;
  const url = publicFileUrl(selected?.file_path);

  return (
	<>
	  <PageHeader title="Regulamento" subtitle="Regras oficiais do campeonato.">
		{data && data.length > 1 && (
		  <select
			className="form-select"
			aria-label="Versão do regulamento"
			value={selected?.id ?? ''}
			onChange={(event) => setSelectedId(Number(event.target.value))}
		  >
			{data.map((item, index) => (
			  <option key={item.id} value={item.id}>
				{item.title}
				{index === 0 ? ' (vigente)' : ''}
			  </option>
			))}
		  </select>
		)}
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={error} />
		{loading && <LoadingState />}
		{data && data.length === 0 && <EmptyState>O regulamento será publicado em breve.</EmptyState>}
		{selected && url && (
		  <>
			<div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
			  <h2 className="h5 mb-0">{selected.title}</h2>
			  <div className="d-flex gap-2">
				<a className="btn btn-outline-light btn-sm" href={url} target="_blank" rel="noopener noreferrer">
				  Abrir em nova aba
				</a>
				<a className="btn btn-brand btn-sm" href={url} download>
				  Baixar PDF
				</a>
			  </div>
			</div>
			<object className="pdf-viewer" data={url} type="application/pdf" aria-label={selected.title}>
			  <p className="p-4">
				Seu navegador não exibe PDF aqui.{' '}
				<a href={url} target="_blank" rel="noopener noreferrer" className="link-brand">
				  Clique para abrir o regulamento
				</a>
				.
			  </p>
			</object>
		  </>
		)}
	  </div>
	</>
  );
}
