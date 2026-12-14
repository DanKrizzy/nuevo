import { PHRASES } from './phrasebook.js';

const FRAGMENTS = {
  fr: {
    'for': 'pour',
    'rent': 'location',
    'sale': 'vente',
    'bed': 'lit',
    'beds': 'lits',
    'bath': 'salle de bain',
    'baths': 'salles de bain',
    'monthly': 'par mois',
    'month': 'mois',
    'year': 'an',
    'annual': 'annuel',
    'view': 'vue',
    'views': 'vues',
    'listing': 'annonce',
    'listings': 'annonces',
    'property': 'bien',
    'properties': 'biens',
    'result': 'résultat',
    'results': 'résultats',
    'match': 'correspondance',
    'matches': 'correspondances',
    'review': 'avis',
    'reviews': 'avis',
    'inquiry': 'demande',
    'inquiries': 'demandes',
    'viewing': 'visite',
    'viewings': 'visites',
    'open': 'Ouvrir',
    'close': 'Fermer',
    'save': 'Enregistrer',
    'saved': 'Enregistré',
    'from': 'À partir de',
    'by': 'Par',
    'more in': 'Plus à',
    'selected': 'sélectionnés',
    'optional': 'facultatif',
    'required': 'obligatoire',
    'free': 'gratuit',
    'featured': 'à la une',
    'popular': 'populaire',
  },
  rw: {
    'for': 'kwa',
    'rent': 'ubukode',
    'sale': 'kugurisha',
    'bed': 'igitanda',
    'beds': 'ibitanda',
    'bath': 'ubwiherero',
    'baths': 'ubwiherero',
    'monthly': 'ku kwezi',
    'month': 'ukwezi',
    'year': 'umwaka',
    'annual': 'buri mwaka',
    'view': 'kureba',
    'views': 'abarebye',
    'listing': 'itangazo',
    'listings': 'amatangazo',
    'property': 'inzu',
    'properties': 'amazu',
    'result': 'igisubizo',
    'results': 'ibisubizo',
    'match': 'ihuye',
    'matches': 'bihuye',
    'review': 'igitekerezo',
    'reviews': 'ibitekerezo',
    'inquiry': 'ikibazo',
    'inquiries': 'ibibazo',
    'viewing': 'gusura',
    'viewings': 'gusura',
    'open': 'Fungura',
    'close': 'Funga',
    'save': 'Bika',
    'saved': 'Byabitswe',
    'from': 'Kuva',
    'by': 'Na',
    'more in': 'Byinshi muri',
    'selected': 'byatoranyijwe',
    'optional': 'bidategetswe',
    'required': 'ngombwa',
    'free': 'ubuntu',
    'featured': 'byagaragajwe',
    'popular': 'bikundwa',
  },
  sw: {
    'for': 'kwa',
    'rent': 'kukodi',
    'sale': 'kuuza',
    'bed': 'kitanda',
    'beds': 'vitanda',
    'bath': 'bafu',
    'baths': 'bafu',
    'monthly': 'kwa mwezi',
    'month': 'mwezi',
    'year': 'mwaka',
    'annual': 'kila mwaka',
    'view': 'mwonekano',
    'views': 'mionekano',
    'listing': 'tangazo',
    'listings': 'matangazo',
    'property': 'mali',
    'properties': 'mali',
    'result': 'matokeo',
    'results': 'matokeo',
    'match': 'inalingana',
    'matches': 'zinazolingana',
    'review': 'hakiki',
    'reviews': 'hakiki',
    'inquiry': 'swali',
    'inquiries': 'maswali',
    'viewing': 'kutazama',
    'viewings': 'kutazama',
    'open': 'Fungua',
    'close': 'Funga',
    'save': 'Hifadhi',
    'saved': 'Imehifadhiwa',
    'from': 'Kuanzia',
    'by': 'Na',
    'more in': 'Zaidi katika',
    'selected': 'zilizochaguliwa',
    'optional': 'si lazima',
    'required': 'inahitajika',
    'free': 'bure',
    'featured': 'maarufu',
    'popular': 'maarufu',
  },
};

const DYNAMIC = {
  fr: [
    [/^(\d[\d\s.,]*)\s*(?:beds?|bedrooms?)$/i, (m) => `${m[1]} lits`],
    [/^(\d[\d\s.,]*)\s*(?:baths?|bathrooms?)$/i, (m) => `${m[1]} salles de bain`],
    [/^(\d[\d\s.,]*)\s*views?$/i, (m) => `${m[1]} vues`],
    [/^(\d[\d\s.,]*)\s*(?:listings?|properties)$/i, (m) => `${m[1]} biens`],
    [/^(\d[\d\s.,]*)\s*(?:results?|matches?)$/i, (m) => `${m[1]} résultats`],
    [/^(\d[\d\s.,]*)\s*reviews?$/i, (m) => `${m[1]} avis`],
    [/^(\d[\d\s.,]*)\s*inquiries$/i, (m) => `${m[1]} demandes`],
    [/^(\d[\d\s.,]*)\s*viewings?$/i, (m) => `${m[1]} visites`],
    [/^Page (\d+) (?:of|sur) (\d+)$/i, (m) => `Page ${m[1]} sur ${m[2]}`],
    [/^(\d+) selected$/i, (m) => `${m[1]} sélectionnés`],
    [/^(\d+) days? ago$/i, (m) => `il y a ${m[1]} jours`],
    [/^(\d+) hours? ago$/i, (m) => `il y a ${m[1]} heures`],
    [/^(\d+) minutes? ago$/i, (m) => `il y a ${m[1]} minutes`],
    [/^From (.+)$/i, (m) => `À partir de ${m[1]}`],
    [/^More in (.+)$/i, (m) => `Plus à ${m[1]}`],
    [/^By (.+)$/i, (m) => `Par ${m[1]}`],
    [/^(\d+) of (\d+)$/i, (m) => `${m[1]} sur ${m[2]}`],
  ],
  rw: [
    [/^(\d[\d\s.,]*)\s*(?:beds?|bedrooms?)$/i, (m) => `${m[1]} ibitanda`],
    [/^(\d[\d\s.,]*)\s*(?:baths?|bathrooms?)$/i, (m) => `${m[1]} ubwiherero`],
    [/^(\d[\d\s.,]*)\s*views?$/i, (m) => `${m[1]} abarebye`],
    [/^(\d[\d\s.,]*)\s*(?:listings?|properties)$/i, (m) => `${m[1]} amazu`],
    [/^(\d[\d\s.,]*)\s*(?:results?|matches?)$/i, (m) => `${m[1]} ibisubizo`],
    [/^(\d[\d\s.,]*)\s*reviews?$/i, (m) => `${m[1]} ibitekerezo`],
    [/^(\d[\d\s.,]*)\s*inquiries$/i, (m) => `${m[1]} ibibazo`],
    [/^(\d[\d\s.,]*)\s*viewings?$/i, (m) => `${m[1]} gusura`],
    [/^Page (\d+) (?:of|sur) (\d+)$/i, (m) => `Ipaji ${m[1]} kuri ${m[2]}`],
    [/^(\d+) selected$/i, (m) => `${m[1]} byatoranyijwe`],
    [/^(\d+) days? ago$/i, (m) => `hashize iminsi ${m[1]}`],
    [/^(\d+) hours? ago$/i, (m) => `hashize amasaha ${m[1]}`],
    [/^(\d+) minutes? ago$/i, (m) => `hashize iminota ${m[1]}`],
    [/^From (.+)$/i, (m) => `Kuva ${m[1]}`],
    [/^More in (.+)$/i, (m) => `Byinshi muri ${m[1]}`],
    [/^By (.+)$/i, (m) => `Na ${m[1]}`],
    [/^(\d+) of (\d+)$/i, (m) => `${m[1]} kuri ${m[2]}`],
  ],
  sw: [
    [/^(\d[\d\s.,]*)\s*(?:beds?|bedrooms?)$/i, (m) => `${m[1]} vitanda`],
    [/^(\d[\d\s.,]*)\s*(?:baths?|bathrooms?)$/i, (m) => `${m[1]} bafu`],
    [/^(\d[\d\s.,]*)\s*views?$/i, (m) => `${m[1]} mionekano`],
    [/^(\d[\d\s.,]*)\s*(?:listings?|properties)$/i, (m) => `${m[1]} mali`],
    [/^(\d[\d\s.,]*)\s*(?:results?|matches?)$/i, (m) => `${m[1]} matokeo`],
    [/^(\d[\d\s.,]*)\s*reviews?$/i, (m) => `${m[1]} hakiki`],
    [/^(\d[\d\s.,]*)\s*inquiries$/i, (m) => `${m[1]} maswali`],
    [/^(\d[\d\s.,]*)\s*viewings?$/i, (m) => `${m[1]} kutazama`],
    [/^Page (\d+) (?:of|sur|kati ya) (\d+)$/i, (m) => `Ukurasa ${m[1]} kati ya ${m[2]}`],
    [/^(\d+) selected$/i, (m) => `${m[1]} zilizochaguliwa`],
    [/^(\d+) days? ago$/i, (m) => `siku ${m[1]} zilizopita`],
    [/^(\d+) hours? ago$/i, (m) => `saa ${m[1]} zilizopita`],
    [/^(\d+) minutes? ago$/i, (m) => `dakika ${m[1]} zilizopita`],
    [/^From (.+)$/i, (m) => `Kuanzia ${m[1]}`],
    [/^More in (.+)$/i, (m) => `Zaidi katika ${m[1]}`],
    [/^By (.+)$/i, (m) => `Na ${m[1]}`],
    [/^(\d+) of (\d+)$/i, (m) => `${m[1]} kati ya ${m[2]}`],
  ],
};

const normalise = (value) =>
  value
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const lowerMaps = new Map();

function lowerMap(locale) {
  if (lowerMaps.has(locale)) return lowerMaps.get(locale);
  const source = PHRASES[locale] || {};
  const map = new Map();
  for (const [key, value] of Object.entries(source)) {
    map.set(normalise(key).toLowerCase(), value);
  }
  lowerMaps.set(locale, map);
  return map;
}

export function translatePhrase(locale, value) {
  if (!value || locale === 'en') return value;
  const dictionary = PHRASES[locale];
  if (dictionary && Object.prototype.hasOwnProperty.call(dictionary, value)) {
    return dictionary[value];
  }

  const key = normalise(value);
  if (dictionary && Object.prototype.hasOwnProperty.call(dictionary, key)) {
    return dictionary[key];
  }

  const lookup = lowerMap(locale).get(key.toLowerCase());
  if (lookup) return lookup;

  const fragments = FRAGMENTS[locale];
  if (fragments && Object.prototype.hasOwnProperty.call(fragments, key.toLowerCase())) {
    return fragments[key.toLowerCase()];
  }

  const rules = DYNAMIC[locale] || [];
  for (const [pattern, replacer] of rules) {
    const match = key.match(pattern);
    if (match) return replacer(match);
  }

  return value;
}

export function translateText(locale, text) {
  if (!text || locale === 'en') return text;
  const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match || !match[2]) return text;
  const translated = translatePhrase(locale, match[2]);
  return translated === match[2] ? text : `${match[1]}${translated}${match[3]}`;
}
