import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BRAND, whatsappLink } from '../brand';
import { PRODUCTS, productPath } from '../data/products';
import { SOLUTIONS, solutionPath } from '../data/solutions';
import useSiteSettings from '../useSiteSettings';
import Logo from './Logo';
import { Container } from './ui';

const Col = ({ title, children }) => (
  <div>
    <h3 className="text-sm font-semibold text-white">{title}</h3>
    <ul className="mt-4 space-y-3 text-[14.5px]">{children}</ul>
  </div>
);
const FLink = ({ to, children }) => <li><Link to={to} className="text-white/60 transition-colors hover:text-white">{children}</Link></li>;

const LinkedIn = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>
);
const Instagram = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>
);
const WhatsApp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.9 9.9 0 1 1 8.37 4.63m8.42-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>
);

export default function Footer() {
  const s = useSiteSettings();
  const year = new Date().getFullYear();
  return (
    <footer className="bg-rv-night text-white">
      <Container className="py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo dark />
            <p className="mt-5 text-[14.5px] leading-relaxed text-white/60">
              {BRAND.name} builds practical business software for growing businesses — billing and inventory, consumption management, document generation and construction management — and custom software when a business needs something of its own.
            </p>
            <div className="mt-6 flex gap-2">
              {s.socialLinks?.linkedin && <a href={s.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:border-white/25 hover:text-white"><LinkedIn /></a>}
              {s.socialLinks?.instagram && <a href={s.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:border-white/25 hover:text-white"><Instagram /></a>}
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:border-white/25 hover:text-white"><WhatsApp /></a>
            </div>
          </div>
          <Col title="Products">
            {PRODUCTS.map((p) => <FLink key={p.slug} to={productPath(p)}>{p.name}</FLink>)}
            <FLink to="/custom-development">Custom Development</FLink>
          </Col>
          <Col title="Solutions">
            {SOLUTIONS.map((x) => <FLink key={x.slug} to={solutionPath(x)}>{x.title}</FLink>)}
          </Col>
          <Col title="Company">
            <FLink to="/about">About Us</FLink>
            <FLink to="/contact">Contact</FLink>
            <FLink to="/book-a-demo">Book a Demo</FLink>
            <FLink to="/privacy-policy">Privacy Policy</FLink>
            <FLink to="/terms-of-service">Terms and Conditions</FLink>
          </Col>
        </div>

        <div className="mt-14 grid gap-6 border-t border-white/10 pt-10 text-[14.5px] text-white/60 md:grid-cols-3">
          <p className="flex gap-3"><MapPin size={18} className="mt-0.5 flex-none text-white/40" />{s.address}</p>
          <p className="flex gap-3"><Mail size={18} className="mt-0.5 flex-none text-white/40" /><a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a></p>
          <p className="flex gap-3"><Phone size={18} className="mt-0.5 flex-none text-white/40" /><a href={`tel:${String(s.phone).replace(/\s+/g, '')}`} className="hover:text-white">{s.phone}</a></p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-8 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} {BRAND.name}. All rights reserved.</p>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Legal">
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-white">Terms and Conditions</Link>
            <Link to="/cookie-policy" className="hover:text-white">Cookie Policy</Link>
            <Link to="/refund-cancellation" className="hover:text-white">Cancellation &amp; Refund</Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
