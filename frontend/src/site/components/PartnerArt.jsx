// Illustrations for the partner program pages (SVG: sharp on every screen, a few KB).
import React from 'react';

const SKIN_A = '#C68A63';
const SKIN_B = '#8D5A3B';
const HAIR = '#1B1A2E';

/** A partner showing the software on a tablet to a shop owner at the counter. */
export function PartnerHeroArt({ className }) {
  return (
    <svg viewBox="0 0 560 470" className={className} role="img" aria-label="A Reyven partner shows billing software on a tablet to a shop owner, who uses it on a laptop at the counter">
      <defs>
        <linearGradient id="ph-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EAF1FF" /><stop offset="1" stopColor="#F3EEFF" /></linearGradient>
        <linearGradient id="ph-counter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F6BDE" /><stop offset="1" stopColor="#2457BD" /></linearGradient>
        <linearGradient id="ph-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16204A" /><stop offset="1" stopColor="#0E1530" /></linearGradient>
        <filter id="ph-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#121833" floodOpacity=".14" /></filter>
      </defs>

      {/* backdrop */}
      <rect x="16" y="40" width="528" height="400" rx="40" fill="url(#ph-bg)" />
      <circle cx="470" cy="92" r="70" fill="#fff" opacity=".55" />
      <ellipse cx="290" cy="424" rx="250" ry="16" fill="#121833" opacity=".07" />

      {/* shop: awning, wall, shelf */}
      <rect x="306" y="128" width="214" height="200" rx="6" fill="#fff" stroke="#DCE3F2" />
      <g>
        <rect x="296" y="96" width="234" height="34" rx="6" fill="#7B3FE4" />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={296 + i * 39} y="96" width="19.5" height="34" fill="#fff" opacity=".9" />)}
        <path d={Array.from({ length: 12 }, (_, i) => `M${296 + i * 19.5} 130 a9.75 9.75 0 0 0 19.5 0`).join(' ')} fill="#7B3FE4" />
      </g>
      <text x="413" y="88" textAnchor="middle" fontSize="15" fontWeight="700" fill="#121833">SHARMA STORE</text>
      <rect x="326" y="160" width="70" height="6" rx="3" fill="#E7ECF7" />
      {[[330, 142, '#F59E0B'], [346, 146, '#10B981'], [360, 140, '#2F6BDE'], [376, 146, '#EC4899']].map(([x, y, c]) => <rect key={x} x={x} y={y} width="12" height={166 - y - 4} rx="2" fill={c} opacity=".85" />)}
      <rect x="326" y="196" width="70" height="6" rx="3" fill="#E7ECF7" />
      {[[330, 178, '#2F6BDE'], [344, 182, '#F59E0B'], [358, 176, '#10B981']].map(([x, y, c]) => <rect key={x} x={x} y={y} width="12" height={202 - y - 4} rx="2" fill={c} opacity=".85" />)}

      {/* shop owner */}
      <g>
        <path d="M430 246c-30 0-46 16-50 44h100c-4-28-20-44-50-44z" fill="#10B981" />
        <path d="M418 246l12 16 12-16" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <rect x="422" y="226" width="16" height="22" rx="6" fill={SKIN_B} />
        <circle cx="430" cy="210" r="24" fill={SKIN_B} />
        <path d="M405 207c0-18 12-28 26-28 15 0 25 9 25 25-7-8-18-11-30-10-8 1-15 5-21 13z" fill={HAIR} />
        <circle cx="421" cy="213" r="2.2" fill={HAIR} /><circle cx="439" cy="213" r="2.2" fill={HAIR} />
        <path d="M423 223c4 3 10 3 14 0" stroke={HAIR} strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>

      {/* counter + laptop */}
      <rect x="290" y="288" width="240" height="112" rx="10" fill="url(#ph-counter)" />
      <rect x="290" y="288" width="240" height="12" rx="6" fill="#5B8CEB" />
      <rect x="306" y="320" width="56" height="8" rx="4" fill="#fff" opacity=".25" />
      <rect x="306" y="336" width="36" height="8" rx="4" fill="#fff" opacity=".18" />
      <g filter="url(#ph-shadow)">
        <rect x="334" y="222" width="96" height="62" rx="6" fill="url(#ph-screen)" />
        <rect x="342" y="230" width="40" height="5" rx="2.5" fill="#8FB2F5" />
        {[0, 1, 2].map((i) => <g key={i}><rect x="342" y={242 + i * 10} width="50" height="4" rx="2" fill="#fff" opacity=".35" /><rect x={402} y={242 + i * 10} width="20" height="4" rx="2" fill="#34D399" /></g>)}
        <rect x="342" y="272" width="80" height="6" rx="3" fill="#2F6BDE" />
        <path d="M322 284h120l-8 8H330z" fill="#C9D3EA" />
      </g>

      {/* partner with tablet */}
      <g>
        <rect x="132" y="318" width="22" height="92" rx="8" fill="#1B2448" />
        <rect x="162" y="318" width="22" height="92" rx="8" fill="#232E5A" />
        <ellipse cx="141" cy="412" rx="17" ry="6" fill="#121833" />
        <ellipse cx="175" cy="412" rx="17" ry="6" fill="#121833" />
        <path d="M158 190c-34 0-50 20-52 56l-4 82h112l-4-82c-2-36-18-56-52-56z" fill="#2F6BDE" />
        <path d="M144 192l14 30 14-30" fill="#fff" />
        <path d="M158 222v60" stroke="#fff" strokeWidth="1.5" opacity=".35" />
        <path d="M142 194l16 46" stroke="#F59E0B" strokeWidth="3" />
        <rect x="150" y="238" width="22" height="28" rx="4" fill="#fff" stroke="#F59E0B" strokeWidth="2" />
        <rect x="155" y="244" width="12" height="3" rx="1.5" fill="#2F6BDE" />
        <rect x="155" y="251" width="12" height="2" rx="1" fill="#94A3B8" />
        <rect x="150" y="168" width="16" height="26" rx="6" fill={SKIN_A} />
        <circle cx="158" cy="150" r="27" fill={SKIN_A} />
        <path d="M131 148c-2-22 12-34 29-34 18 0 30 12 27 32-5-10-15-15-28-15-12 0-21 6-28 17z" fill={HAIR} />
        <circle cx="149" cy="153" r="2.4" fill={HAIR} /><circle cx="168" cy="153" r="2.4" fill={HAIR} />
        <path d="M150 164c5 4 12 4 17 0" stroke={HAIR} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* arm and tablet */}
        <path d="M200 214c18 12 34 26 46 42" stroke="#2F6BDE" strokeWidth="20" strokeLinecap="round" fill="none" />
        <g transform="rotate(-14 262 232)" filter="url(#ph-shadow)">
          <rect x="226" y="196" width="76" height="56" rx="8" fill="#121833" />
          <rect x="231" y="201" width="66" height="46" rx="4" fill="#fff" />
          <rect x="236" y="206" width="26" height="4" rx="2" fill="#2F6BDE" />
          {[[238, 236, 10], [250, 230, 16], [262, 224, 22], [274, 218, 28]].map(([x, y, h]) => <rect key={x} x={x} y={y} width="8" height={h - 6} rx="2" fill={x === 274 ? '#10B981' : '#BFD0F5'} />)}
        </g>
        <circle cx="250" cy="258" r="9" fill={SKIN_A} />
        <path d="M112 232c-6 30-4 58 4 80" stroke="#2F6BDE" strokeWidth="20" strokeLinecap="round" fill="none" />
        <circle cx="117" cy="316" r="9" fill={SKIN_A} />
      </g>

      {/* demo connection */}
      <path d="M302 210c14-14 28-18 40-16" stroke="#7B3FE4" strokeWidth="2.5" strokeDasharray="5 7" fill="none" className="rv-dash" strokeLinecap="round" />

      {/* floating cards */}
      <g filter="url(#ph-shadow)">
        <rect x="34" y="58" width="196" height="58" rx="14" fill="#fff" />
        <circle cx="62" cy="87" r="15" fill="#ECFDF5" />
        <path d="M55 87l5 5 9-10" stroke="#10B981" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="86" y="82" fontSize="13" fontWeight="700" fill="#121833">Sale closed</text>
        <text x="86" y="100" fontSize="12" fill="#5B6485">Commission added</text>
      </g>
      <g filter="url(#ph-shadow)">
        <rect x="362" y="352" width="168" height="58" rx="14" fill="#fff" />
        <circle cx="390" cy="381" r="15" fill="#F3EEFF" />
        <circle cx="390" cy="381" r="7" fill="none" stroke="#7B3FE4" strokeWidth="2.2" /><path d="M390 377v4l3 2" stroke="#7B3FE4" strokeWidth="2" fill="none" strokeLinecap="round" />
        <text x="414" y="376" fontSize="13" fontWeight="700" fill="#121833">Your own hours</text>
        <text x="414" y="394" fontSize="12" fill="#5B6485">Alongside your job</text>
      </g>
    </svg>
  );
}

/** "Your day": the partner work fits around a job or business. */
export function DayTimeline({ className }) {
  const blocks = [
    { from: 9, to: 18, label: 'Your job or business', fill: '#E4E9F5', text: '#5B6485' },
    { from: 7, to: 9, label: 'Partner', fill: '#10B981', text: '#fff' },
    { from: 18, to: 21, label: 'Partner', fill: '#10B981', text: '#fff' }
  ];
  const x = (h) => 20 + ((h - 6) / 16) * 520;
  return (
    <svg viewBox="0 0 560 110" className={className} role="img" aria-label="A day from 6 AM to 10 PM: your job takes 9 to 6, partner work fits in the morning or the evening">
      <rect x="20" y="34" width="520" height="40" rx="12" fill="#F6F8FC" stroke="#E4E9F5" />
      {blocks.map((b) => (
        <g key={`${b.from}-${b.to}`}>
          <rect x={x(b.from) + 2} y="38" width={x(b.to) - x(b.from) - 4} height="32" rx="9" fill={b.fill} />
          {b.label && <text x={(x(b.from) + x(b.to)) / 2} y="59" textAnchor="middle" fontSize="12.5" fontWeight="600" fill={b.text}>{b.label}</text>}
        </g>
      ))}
      {[6, 9, 12, 15, 18, 21].map((h) => (
        <text key={h} x={x(h)} y="94" textAnchor={h === 6 ? 'start' : 'middle'} fontSize="11" fill="#7A829C">{h === 12 ? '12 PM' : h < 12 ? `${h} AM` : `${h - 12} PM`}</text>
      ))}
      <text x="20" y="22" fontSize="12" fontWeight="600" fill="#121833">A typical day</text>
      <g transform="translate(370 10)"><rect width="12" height="12" rx="3" fill="#10B981" /><text x="18" y="10.5" fontSize="11.5" fill="#5B6485">Partner work, when you like</text></g>
    </svg>
  );
}
