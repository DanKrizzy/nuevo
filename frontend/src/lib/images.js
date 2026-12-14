import fallbackImage from '../assets/fallback.svg';

const U = (id, width = 1800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
const P = (id, width = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

export const IMAGES = {
  hero: U('photo-1600596542815-ffad4c1539a9', 2400),
  heroAlt: U('photo-1600585154340-be6161a56a0c', 2000),
  auth: U('photo-1600607687939-ce8a6c25118c', 1600),
  invest: U('photo-1613490493576-7fde63acd811', 1800),
  kubaka: U('photo-1500382017468-9049fed747ef', 1800),
  contact: P(1402787, 1800),
  villa: U('photo-1512917774080-9991f1c4c750', 1600),
  interior: U('photo-1600210492486-724fe5c67fb0', 1600),
  city: P(325185, 1600),
  hills: P(842711, 1600),
  land: P(440731, 1600),
  commercial: U('photo-1486406146926-c627a92ad1ab', 1600),
  fallback: fallbackImage,
};

export const DESTINATION_FALLBACKS = {
  kigali: IMAGES.city,
  gasabo: IMAGES.city,
  kicukiro: P(466685, 1400),
  nyarugenge: P(681335, 1400),
  musanze: P(417074, 1400),
  rubavu: P(1402787, 1400),
  huye: IMAGES.hills,
  rwamagana: P(842711, 1400),
};
