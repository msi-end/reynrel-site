import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../brand';
import { cx } from './ui';

// Mark image + typeset wordmark (Montserrat, as in the logo) so it stays sharp at any size.
export default function Logo({ dark, className, onClick }) {
  return (
    <Link to="/" onClick={onClick} className={cx('flex items-center gap-2.5', className)} aria-label={`${BRAND.name} — home`}>
      <img src={BRAND.logoMark} alt="" width="46" height="26" className="h-[26px] w-[46px] object-contain" />
      <span className="flex flex-col leading-none">
        <span className={cx('font-wordmark text-[21px] font-bold tracking-[-0.01em] leading-none', dark ? 'text-white' : 'text-[#394163]')}>reyven</span>
        <span className={cx('mt-[3px] font-wordmark text-[8.5px] font-medium tracking-[0.34em] leading-none', dark ? 'text-white/60' : 'text-[#5a6080]')}>TECHNOLOGIES</span>
      </span>
    </Link>
  );
}
