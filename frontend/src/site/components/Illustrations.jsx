import React from 'react';
import { cx } from './ui';

// Scene illustrations drawn as inline SVG: sharp at any size, no image weight, brand colours.
// Each gradient/filter id carries a prefix so two scenes can share a page.

const INK = '#121833';

function Chip({ x, y, w, text, dot = '#2F6BDE', filter, check }) {
  return (
    <g filter={filter}>
      <rect x={x} y={y} width={w} height="26" rx="13" fill="#fff" />
      <circle cx={x + 14} cy={y + 13} r="7" fill={dot} />
      {check
        ? <path d={`M${x + 10.6} ${y + 13.2}l2.4 2.4 4.4-4.6`} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        : <circle cx={x + 14} cy={y + 13} r="2.4" fill="#fff" />}
      <text x={x + 27} y={y + 17} fontSize="10.5" fontWeight="600" fill={INK}>{text}</text>
    </g>
  );
}

// Things on a shop shelf: [x, width, height, colour, kind]
const SHELF_TOP = [[52, 26, 34, '#7B3FE4', 'box'], [82, 18, 40, '#29ABE2', 'bottle'], [104, 30, 26, '#F5A524', 'box'], [138, 20, 38, '#34C38F', 'bottle'], [162, 34, 30, '#FF7A59', 'box'], [200, 24, 36, '#2F6BDE', 'box'], [228, 18, 42, '#7B3FE4', 'bottle'], [250, 30, 28, '#29ABE2', 'box'], [284, 24, 34, '#F5A524', 'box'], [312, 20, 40, '#34C38F', 'bottle'], [336, 32, 30, '#2F6BDE', 'box'], [372, 22, 36, '#FF7A59', 'box'], [398, 18, 40, '#7B3FE4', 'bottle'], [420, 30, 26, '#34C38F', 'box'], [454, 22, 34, '#29ABE2', 'box']];
const SHELF_LOW = [[52, 34, 30, '#2F6BDE', 'box'], [90, 20, 38, '#FF7A59', 'bottle'], [114, 26, 32, '#34C38F', 'box'], [144, 30, 24, '#7B3FE4', 'box'], [178, 18, 40, '#F5A524', 'bottle'], [200, 30, 30, '#29ABE2', 'box'], [432, 26, 32, '#7B3FE4', 'box'], [462, 18, 38, '#34C38F', 'bottle']];

function ShelfItem({ base, item: [x, w, h, c, kind] }) {
  if (kind === 'bottle') {
    return (
      <g>
        <rect x={x + w * 0.32} y={base - h} width={w * 0.36} height={h * 0.22} rx="2" fill={c} opacity=".75" />
        <rect x={x} y={base - h * 0.82} width={w} height={h * 0.82} rx="5" fill={c} />
        <rect x={x + 3} y={base - h * 0.5} width={w - 6} height={h * 0.2} rx="2" fill="#fff" opacity=".85" />
      </g>
    );
  }
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} rx="3" fill={c} />
      <rect x={x + 4} y={base - h * 0.62} width={w - 8} height={h * 0.24} rx="2" fill="#fff" opacity=".85" />
    </g>
  );
}

/** BillingOS: a shop counter with a billing screen, barcode scanner and receipt printer. */
export function ShopScene({ className }) {
  const f = 'url(#shopShadow)';
  return (
    <svg viewBox="0 0 520 340" className={cx('h-auto w-full', className)} role="img" aria-label="Illustration: a shop counter with a billing screen showing a paid invoice, a barcode scanner reading a box and a receipt printer">
      <defs>
        <linearGradient id="shopWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8F0FD" /><stop offset="1" stopColor="#F7F9FE" /></linearGradient>
        <linearGradient id="shopCounter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C2453" /><stop offset="1" stopColor="#0E1530" /></linearGradient>
        <filter id="shopShadow" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor={INK} floodOpacity=".16" /></filter>
      </defs>
      <rect width="520" height="340" rx="24" fill="url(#shopWall)" />
      {/* Awning */}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${24 + i * 47.2} 22h47.2v28a23.6 12 0 0 1-47.2 0z`} fill={i % 2 ? '#fff' : '#2F6BDE'} />
      ))}
      <rect x="18" y="14" width="484" height="12" rx="6" fill="#1C2453" />
      {/* Shelves */}
      {SHELF_TOP.map((it) => <ShelfItem key={`t${it[0]}`} base={118} item={it} />)}
      <rect x="36" y="118" width="448" height="6" rx="3" fill="#C2D3F5" />
      {SHELF_LOW.map((it) => <ShelfItem key={`l${it[0]}`} base={182} item={it} />)}
      <rect x="36" y="182" width="448" height="6" rx="3" fill="#C2D3F5" />
      {/* Counter */}
      <rect x="24" y="224" width="472" height="92" rx="14" fill="url(#shopCounter)" />
      <rect x="24" y="224" width="472" height="9" rx="4.5" fill="#2E3A78" />
      <rect x="44" y="262" width="432" height="2" rx="1" fill="#fff" opacity=".07" />
      {/* Monitor */}
      <rect x="336" y="206" width="12" height="16" fill="#8E9AC0" />
      <path d="M318 226l8-8h32l8 8z" fill="#8E9AC0" />
      <rect x="256" y="92" width="172" height="118" rx="10" fill={INK} />
      <rect x="263" y="99" width="158" height="104" rx="6" fill="#fff" />
      <text x="272" y="117" fontSize="10" fontWeight="700" fill={INK}>Tax invoice</text>
      <rect x="380" y="107" width="34" height="14" rx="7" fill="#DCF5E7" />
      <text x="397" y="117" fontSize="8" fontWeight="700" fill="#0F7A43" textAnchor="middle">Paid</text>
      {[62, 46, 56].map((w, i) => (
        <g key={w}>
          <rect x="272" y={130 + i * 14} width={w} height="5" rx="2.5" fill="#D5DBEA" />
          <rect x="384" y={130 + i * 14} width="28" height="5" rx="2.5" fill="#C9D8F7" />
        </g>
      ))}
      <rect x="272" y="174" width="140" height="1" fill="#E6E8F0" />
      <text x="272" y="191" fontSize="9.5" fontWeight="600" fill={INK}>Total</text>
      <text x="412" y="191" fontSize="11" fontWeight="700" fill="#2F6BDE" textAnchor="end">₹1,450</text>
      {/* Receipt printer */}
      <path d="M449 200V150l4.33-5 4.33 5 4.33-5 4.33 5 4.33-5 4.33 5V200z" fill="#fff" stroke="#E1E6F2" />
      {[16, 12, 14, 10].map((w, i) => <rect key={i} x="453" y={158 + i * 8} width={w} height="3" rx="1.5" fill="#D5DBEA" />)}
      <rect x="438" y="196" width="48" height="30" rx="7" fill="#2B3252" />
      <rect x="445" y="199" width="34" height="3" rx="1.5" fill="#0E1530" />
      <circle cx="476" cy="215" r="2.5" fill="#34C38F" />
      {/* Box with barcode and scanner beam */}
      <rect x="116" y="188" width="66" height="38" rx="4" fill="#F5A524" />
      <rect x="126" y="196" width="46" height="22" rx="2" fill="#fff" />
      {[0, 3, 5, 9, 11, 14, 18, 20, 23, 27, 29, 32, 36, 38].map((o, i) => <rect key={o} x={130 + o} y="199" width={i % 3 === 0 ? 2 : 1.2} height="15" fill={INK} />)}
      <path d="M99 157v12l75 38h-48z" fill="#FF4D6D" opacity=".16" />
      <rect x="124" y="206" width="50" height="1.6" rx=".8" fill="#FF4D6D" />
      <path d="M54 172h18l-5 34a3 3 0 0 1-3 2.5h-9a3 3 0 0 1-3-3.2z" fill="#1C2453" />
      <rect x="40" y="150" width="62" height="24" rx="10" fill="#2B3252" />
      <rect x="96" y="154" width="5" height="16" rx="2" fill="#FF4D6D" />
      {/* Labels */}
      <Chip x={150} y={66} w={124} text="GST invoice ready" check filter={f} />
      <Chip x={98} y={244} w={128} text="Stock −1 · 47 left" dot="#F5A524" filter={f} />
      <Chip x={300} y={256} w={112} text="Works offline" dot="#34C38F" check filter={f} />
    </svg>
  );
}

/** OutletOS: a café counter with a tablet POS, a menu board, kitchen tickets and a salon mirror. */
export function OutletScene({ className }) {
  const f = 'url(#outShadow)';
  const menu = [['Masala chai', '₹30'], ['Cold coffee', '₹120'], ['Veg sandwich', '₹90'], ['Paneer tikka', '₹240']];
  const tiles = ['#DCE7FB', '#EDE4FC', '#FFE9C7', '#DDF5EA', '#EDE4FC', '#DDF5EA', '#DCE7FB', '#FFE9C7'];
  return (
    <svg viewBox="0 0 520 340" className={cx('h-auto w-full', className)} role="img" aria-label="Illustration: a café and salon counter with a touch-screen bill, kitchen order tickets, a menu board and a salon mirror">
      <defs>
        <linearGradient id="outWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F1EBFD" /><stop offset="1" stopColor="#FBF9FF" /></linearGradient>
        <linearGradient id="outCounter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2C2160" /><stop offset="1" stopColor="#17123A" /></linearGradient>
        <linearGradient id="outMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DCEBFB" /><stop offset="1" stopColor="#F6F9FF" /></linearGradient>
        <filter id="outShadow" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor={INK} floodOpacity=".16" /></filter>
      </defs>
      <rect width="520" height="340" rx="24" fill="url(#outWall)" />
      {/* Pendant lamps */}
      {[110, 410].map((x) => (
        <g key={x}>
          <rect x={x - 0.75} y="0" width="1.5" height="30" fill="#B7A6E6" />
          <circle cx={x} cy="44" r="22" fill="#FFE7A3" opacity=".35" />
          <path d={`M${x - 16} 44a16 14 0 0 1 32 0z`} fill="#7B3FE4" />
        </g>
      ))}
      {/* Menu board */}
      <rect x="36" y="62" width="152" height="110" rx="12" fill="#1E1840" />
      <text x="52" y="84" fontSize="11" fontWeight="700" fill="#fff" letterSpacing="2">MENU</text>
      {menu.map(([n, p], i) => (
        <g key={n}>
          <text x="52" y={104 + i * 18} fontSize="9.5" fill="#CFC6F5">{n}</text>
          <text x="172" y={104 + i * 18} fontSize="9.5" fontWeight="600" fill="#fff" textAnchor="end">{p}</text>
        </g>
      ))}
      {/* Kitchen ticket rail */}
      <rect x="212" y="66" width="122" height="4" rx="2" fill="#B7A6E6" />
      {[[220, 'KOT 12', 66], [276, 'KOT 13', 56]].map(([x, t, h]) => (
        <g key={t}>
          <path d={`M${x} 70h48v${h}l-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5z`} fill="#fff" stroke="#E4DCF7" />
          <rect x={x + 18} y="64" width="12" height="9" rx="2" fill="#7B3FE4" />
          <text x={x + 8} y="88" fontSize="8.5" fontWeight="700" fill={INK}>{t}</text>
          {[30, 24, 28].slice(0, h > 60 ? 3 : 2).map((w, i) => <rect key={i} x={x + 8} y={96 + i * 9} width={w} height="3.5" rx="1.75" fill="#D5DBEA" />)}
        </g>
      ))}
      {/* Salon mirror */}
      <ellipse cx="430" cy="132" rx="48" ry="64" fill="url(#outMirror)" stroke="#C9B6F5" strokeWidth="7" />
      <path d="M404 110l22-26M410 128l30-36" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
      {/* Counter */}
      <rect x="24" y="226" width="472" height="90" rx="14" fill="url(#outCounter)" />
      <rect x="24" y="226" width="472" height="9" rx="4.5" fill="#3D2F82" />
      {/* Tablet POS */}
      <path d="M262 220h36l8 8h-52z" fill="#9C92C9" />
      <rect x="194" y="134" width="172" height="88" rx="11" fill={INK} />
      <rect x="200" y="140" width="160" height="76" rx="6" fill="#fff" />
      {tiles.map((c, i) => (
        <rect key={i} x={206 + (i % 4) * 25} y={147 + Math.floor(i / 4) * 24} width="21" height="20" rx="4" fill={c} stroke={i === 1 ? '#7B3FE4' : 'none'} strokeWidth="1.6" />
      ))}
      <rect x="306" y="146" width="1" height="64" fill="#E6E8F0" />
      {[34, 26, 30].map((w, i) => <rect key={i} x="313" y={150 + i * 9} width={w} height="3.5" rx="1.75" fill="#D5DBEA" />)}
      <rect x="312" y="196" width="42" height="14" rx="4" fill="#7B3FE4" />
      <text x="333" y="206" fontSize="7.5" fontWeight="700" fill="#fff" textAnchor="middle">Pay ₹450</text>
      {/* Coffee and plate */}
      <ellipse cx="96" cy="226" rx="28" ry="4" fill="#E4DCF7" />
      <path d="M78 196h36l-4 28H82z" fill="#fff" />
      <ellipse cx="96" cy="196" rx="18" ry="3" fill="#8B5A3C" />
      <path d="M114 202a7 7 0 0 1 0 14" fill="none" stroke="#fff" strokeWidth="4" />
      {[86, 96, 106].map((x) => <path key={x} d={`M${x} 189c-4-4 4-6 0-10s4-6 0-9`} fill="none" stroke="#C9B6F5" strokeWidth="2.4" strokeLinecap="round" />)}
      <ellipse cx="156" cy="226" rx="30" ry="5" fill="#fff" />
      <path d="M136 224q20-26 40 0z" fill="#F5A524" />
      <circle cx="150" cy="212" r="2.5" fill="#34C38F" /><circle cx="160" cy="208" r="2.5" fill="#34C38F" /><circle cx="166" cy="216" r="2" fill="#FF7A59" />
      {/* Scissors and comb */}
      <circle cx="404" cy="216" r="5.5" fill="none" stroke="#7B3FE4" strokeWidth="2.6" />
      <circle cx="416" cy="221" r="5.5" fill="none" stroke="#7B3FE4" strokeWidth="2.6" />
      <path d="M408 212l36-10M420 218l26-14" stroke="#9AA6C8" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="448" y="212" width="38" height="7" rx="2" fill="#C9B6F5" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={451 + i * 4} y="219" width="1.6" height="6" fill="#C9B6F5" />)}
      {/* Labels */}
      <Chip x={338} y={84} w={116} text="Sent to kitchen" dot="#7B3FE4" check filter={f} />
      <Chip x={60} y={250} w={142} text="Recipe: stock used up" dot="#F5A524" filter={f} />
      <Chip x={324} y={256} w={150} text="4:30 · Priya · Hair Spa" dot="#29ABE2" filter={f} />
    </svg>
  );
}

/** The notebooks, calculator, sticky notes and phone messages a business runs on before the software. */
export function ToolsMess({ className }) {
  return (
    <svg viewBox="0 0 360 250" className={cx('h-auto w-full', className)} role="img" aria-label="Illustration: a notebook of handwritten bills, a calculator, sticky notes and a phone full of messages">
      <defs>
        <filter id="messShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="7" floodColor={INK} floodOpacity=".14" /></filter>
      </defs>
      {/* Spreadsheet printout */}
      <g transform="rotate(5 290 196)" filter="url(#messShadow)">
        <rect x="226" y="150" width="124" height="88" rx="6" fill="#fff" />
        <rect x="226" y="150" width="124" height="14" rx="6" fill="#34C38F" opacity=".75" />
        {[0, 1, 2, 3, 4].map((r) => <rect key={r} x="226" y={178 + r * 12} width="124" height="1" fill="#E6E8F0" />)}
        {[0, 1, 2].map((c) => <rect key={c} x={262 + c * 30} y="164" width="1" height="74" fill="#E6E8F0" />)}
      </g>
      {/* Notebook */}
      <g transform="rotate(-8 110 125)" filter="url(#messShadow)">
        <rect x="40" y="40" width="134" height="170" rx="8" fill="#FFF6DF" stroke="#F0D9A0" strokeWidth="2" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx="40" cy={56 + i * 18} r="4.5" fill="none" stroke="#B9A57A" strokeWidth="2" />)}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M58 ${72 + i * 18}q8-5 16 0t16 0t16 0t16 0${i % 3 === 1 ? '' : 't16 0'}`} fill="none" stroke="#8C97BA" strokeWidth="1.7" strokeLinecap="round" />
        ))}
        <path d="M120 150l36 14" stroke="#E5484D" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="140" cy="112" rx="24" ry="11" fill="none" stroke="#E5484D" strokeWidth="2" />
      </g>
      {/* Sticky notes */}
      <g transform="rotate(7 178 50)" filter="url(#messShadow)">
        <rect x="150" y="22" width="58" height="58" rx="3" fill="#FFE27A" />
        <path d="M160 40h36M160 52h28M160 64h32" stroke="#B59A2E" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="rotate(-10 312 56)" filter="url(#messShadow)">
        <rect x="286" y="30" width="52" height="52" rx="3" fill="#FFC2CF" />
        <path d="M295 46h32M295 58h22M295 70h28" stroke="#C0566F" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Calculator */}
      <g transform="rotate(10 252 128)" filter="url(#messShadow)">
        <rect x="210" y="70" width="84" height="116" rx="12" fill="#2B3252" />
        <rect x="220" y="80" width="64" height="22" rx="4" fill="#CFE8D5" />
        <text x="279" y="96" fontSize="11" fontWeight="600" fill="#1F4A33" textAnchor="end">12,480</text>
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={220 + (i % 4) * 16.5} y={110 + Math.floor(i / 4) * 17.5} width="12.5" height="12.5" rx="3" fill={i === 3 ? '#F5A524' : '#4A5274'} />
        ))}
      </g>
      {/* Phone with messages */}
      <g transform="rotate(-6 182 186)" filter="url(#messShadow)">
        <rect x="150" y="134" width="64" height="108" rx="12" fill={INK} />
        <rect x="155" y="144" width="54" height="88" rx="6" fill="#ECF8F0" />
        {[[160, 152, 32], [172, 166, 32], [160, 180, 26], [168, 194, 36], [160, 208, 30]].map(([x, y, w], i) => (
          <rect key={i} x={x} y={y} width={w} height="10" rx="5" fill={i % 2 ? '#BFE8CB' : '#fff'} />
        ))}
        <circle cx="210" cy="140" r="8" fill="#E5484D" />
        <text x="210" y="143.5" fontSize="9" fontWeight="700" fill="#fff" textAnchor="middle">9</text>
      </g>
    </svg>
  );
}
