import { PageHeader } from '../components/common/PageHeader';
import { EmptyState } from '../components/common/Feedback';
import { contactConfig } from '../config';
import { instagramUrl, telUrl, whatsAppUrl } from '../domain/format';

interface ContactChannel {
  label: string;
  value: string;
  href: string;
  external: boolean;
}

function buildChannels(): ContactChannel[] {
  const channels: ContactChannel[] = [];
  if (contactConfig.whatsAppDigits) {
	channels.push({
	  label: 'WhatsApp',
	  value: contactConfig.phone || contactConfig.whatsAppDigits,
	  href: whatsAppUrl(contactConfig.whatsAppDigits, 'Olá! Vim pelo site do Tacalepau Racing.'),
	  external: true,
	});
  }
  if (contactConfig.instagramHandle) {
	channels.push({
	  label: 'Instagram',
	  value: `@${contactConfig.instagramHandle}`,
	  href: instagramUrl(contactConfig.instagramHandle),
	  external: true,
	});
  }
  if (contactConfig.email) {
	channels.push({ label: 'E-mail', value: contactConfig.email, href: `mailto:${contactConfig.email}`, external: false });
  }
  if (contactConfig.phone) {
	channels.push({ label: 'Telefone', value: contactConfig.phone, href: telUrl(contactConfig.phone), external: false });
  }
  return channels;
}

export function ContactPage() {
  const channels = buildChannels();
  return (
	<>
	  <PageHeader title="Contato" subtitle="Quer correr com a gente, patrocinar ou tirar dúvidas? Fale com a organização." />
	  <div className="container py-5">
		{channels.length === 0 ? (
		  <EmptyState>Os canais de contato serão publicados em breve.</EmptyState>
		) : (
		  <div className="row g-3">
			{channels.map((channel) => (
			  <div key={channel.label} className="col-sm-6 col-lg-3">
				<a
				  className="contact-card"
				  href={channel.href}
				  {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
				>
				  <span className="contact-label">{channel.label}</span>
				  <span className="contact-value">{channel.value}</span>
				</a>
			  </div>
			))}
		  </div>
		)}
	  </div>
	</>
  );
}
