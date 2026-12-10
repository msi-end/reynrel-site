// Company-wide constants. Contact details are defaults; the live values come from
// Admin → Settings through /api/settings (see useSiteSettings).
export const BRAND = {
  name: 'Reyven Technologies',
  short: 'Reyven',
  tagline: 'Smart Software Solutions for Growing Businesses',
  siteUrl: 'https://reynrel.in',
  logoMark: '/assets/brand/reyven-mark-256.webp',
  logoFull: '/assets/brand/reyven-logo.png',
  ogImage: '/assets/brand/og-image.png'
};

export const CONTACT_DEFAULTS = {
  address: 'House No. 46, LKRB Path, Nabin Nagar, Guwahati, Assam 781024, India',
  email: 'info.reynrel@gmail.com',
  phone: '+91 94010 69337',
  whatsapp: '919864773099',
  socialLinks: {
    linkedin: 'https://www.linkedin.com/company/reynrel',
    instagram: 'https://www.instagram.com/reynrel_infotech'
  }
};

export const whatsappLink = (text = 'Hi Reyven, I would like to know more about your software.', number = CONTACT_DEFAULTS.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
