import React from 'react';
import { useSettings } from '../lib/data';
import { SmartLink, cx } from './ui';

// Sizes: the header uses "md"; the footer uses "lg".
const SIZES = {
  md: { gap: 'gap-2.5', mark: 'h-[26px] w-[46px]', w: 46, h: 26, custom: 'h-8 max-w-[180px]', name: 'text-[21px]', sub: 'mt-[3px] text-[8.5px] tracking-[0.34em]' },
  lg: { gap: 'gap-3.5', mark: 'h-[40px] w-[71px]', w: 71, h: 40, custom: 'h-12 max-w-[240px]', name: 'text-[31px]', sub: 'mt-[5px] text-[11.5px] tracking-[0.36em]' }
};

// Logo mark (Admin → Theme & branding) + typeset wordmark (Montserrat, as in the logo).
export default function Logo({ dark, className, onClick, src, alt, size = 'md' }) {
  const s = useSettings();
  const b = s.branding || {};
  const z = SIZES[size] || SIZES.md;
  const name = s.company?.name || 'Reyven Technologies';
  const custom = !!src;
  const mark = src || b.logo || '/assets/brand/reyven-mark.png';
  return (
    <SmartLink href="/" onClick={onClick} className={cx('flex items-center', z.gap, className)} aria-label={custom || b.showWordmark === false ? `${name} — home` : undefined}>
      <img src={mark} alt={custom ? alt || name : ''} width={custom ? undefined : z.w} height={z.h} className={custom ? cx('w-auto object-contain', z.custom) : cx('object-contain', z.mark)} />
      {!custom && b.showWordmark !== false && (
        <span className="flex flex-col leading-none">
          <span className={cx('font-wordmark font-bold leading-none tracking-[-0.01em]', z.name, dark ? 'text-white' : 'text-[#394163]')}>reyven</span>
          <span className={cx('font-wordmark font-medium leading-none', z.sub, dark ? 'text-white/60' : 'text-[#5a6080]')}>TECHNOLOGIES</span>
        </span>
      )}
    </SmartLink>
  );
}
