import React from 'react';
import { useSettings } from '../lib/data';
import { SmartLink, cx } from './ui';

// Logo mark (Admin → Theme & branding) + typeset wordmark (Montserrat, as in the logo).
export default function Logo({ dark, className, onClick, src, alt }) {
  const s = useSettings();
  const b = s.branding || {};
  const name = s.company?.name || 'Reyven Technologies';
  const custom = !!src;
  const mark = src || b.logo || '/assets/brand/reyven-mark.png';
  return (
    <SmartLink href="/" onClick={onClick} className={cx('flex items-center gap-2.5', className)} aria-label={custom || b.showWordmark === false ? `${name} — home` : undefined}>
      <img src={mark} alt={custom ? alt || name : ''} width={custom ? undefined : 46} height="26" className={custom ? 'h-8 w-auto max-w-[180px] object-contain' : 'h-[26px] w-[46px] object-contain'} />
      {!custom && b.showWordmark !== false && (
        <span className="flex flex-col leading-none">
          <span className={cx('font-wordmark text-[21px] font-bold leading-none tracking-[-0.01em]', dark ? 'text-white' : 'text-[#394163]')}>reyven</span>
          <span className={cx('mt-[3px] font-wordmark text-[8.5px] font-medium leading-none tracking-[0.34em]', dark ? 'text-white/60' : 'text-[#5a6080]')}>TECHNOLOGIES</span>
        </span>
      )}
    </SmartLink>
  );
}
