import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productPath } from '../data/products';
import { Mockup } from './Mockups';
import { Badge, CheckItem, Icon, cx } from './ui';

const featureList = (p) => p.cardFeatures.map((f) => (Array.isArray(f) ? { label: f[0], planned: f[1] === 'planned' } : { label: f, planned: false }));

export default function ProductCard({ product: p, className }) {
  return (
    <article className={cx('group flex flex-col overflow-hidden rounded-2xl border border-rv-line bg-white shadow-[0_1px_2px_rgba(18,24,51,.04)] transition-shadow duration-200 hover:shadow-[0_24px_48px_-24px_rgba(18,24,51,.22)]', className)}>
      <div className="relative h-[210px] overflow-hidden border-b border-rv-line bg-gradient-to-b from-rv-soft to-white" aria-hidden="true">
        <div className="absolute left-6 top-6 w-[640px] origin-top-left scale-[0.62] transition-transform duration-300 group-hover:scale-[0.635]">
          <Mockup name={p.mockup} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex items-center gap-2 text-[13px] font-medium text-rv-muted"><Icon name={p.icon} size={16} className="text-rv-blue" />{p.category}</div>
        <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-rv-ink">{p.name}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{p.summary}</p>
        <ul className="mt-5 grid gap-2.5 text-[14.5px] text-rv-ink sm:grid-cols-2">
          {featureList(p).map((f) => (
            <CheckItem key={f.label} muted={f.planned}>
              <span className={f.planned ? 'text-rv-muted' : undefined}>{f.label}</span>
              {f.planned && <Badge tone="amber" className="ml-1.5 !px-1.5 !py-0 text-[10.5px]">Planned</Badge>}
            </CheckItem>
          ))}
        </ul>
        <div className="mt-auto pt-7">
          <Link to={productPath(p)} className="inline-flex items-center gap-1.5 text-[15px] font-medium text-rv-blue hover:text-rv-blue-dark">
            Explore {p.name} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
