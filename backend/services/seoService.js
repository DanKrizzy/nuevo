import env from '../config/env.js';
import { Property, PropertyImage, Location, Category, User } from '../models/index.js';

const escapeXml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const absoluteUrl = (path) => `${env.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
const absoluteImage = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${env.publicApiUrl}${url.startsWith('/') ? url : `/${url}`}`;
};

const truncate = (text, length = 160) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= length) return clean;
  return `${clean.slice(0, length - 1).trimEnd()}…`;
};

export const getPropertySeo = async (slugOrId) => {
  const where = /^\d+$/.test(String(slugOrId)) ? { id: Number(slugOrId) } : { slug: String(slugOrId) };
  const property = await Property.findOne({
    where: { ...where, status: 'published' },
    include: [
      { model: PropertyImage, as: 'images', attributes: ['url', 'isCover'], separate: true, order: [['isCover', 'DESC']] },
      { model: Location, as: 'location', attributes: ['name', 'slug'] },
      { model: Category, as: 'category', attributes: ['name', 'slug'] },
    ],
  });
  if (!property) return null;
  const base = property.toJSON();
  const title = `${base.title} | ${base.location?.name || 'Rwanda'} | Urugo`;
  const description = truncate(
    base.description ||
      `${base.category?.name || 'Property'} ${base.listingType === 'rent' ? 'for rent' : 'for sale'} in ${
        base.location?.name || 'Rwanda'
      }. View price, photos and contact details on Urugo.`
  );
  const canonical = absoluteUrl(`/properties/${base.slug}`);
  const image = absoluteImage(base.images?.find((item) => item.isCover)?.url || base.images?.[0]?.url);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: base.title,
    description,
    url: canonical,
    ...(image ? { image } : {}),
    datePosted: base.publishedAt || base.createdAt,
    address: {
      '@type': 'PostalAddress',
      addressLocality: base.location?.name || base.neighborhood || 'Rwanda',
      addressCountry: 'RW',
    },
    ...(base.bedrooms ? { numberOfBedrooms: base.bedrooms } : {}),
    ...(base.bathrooms ? { numberOfBathroomsTotal: base.bathrooms } : {}),
    ...(base.areaSqm ? { floorSize: { '@type': 'QuantitativeValue', value: Number(base.areaSqm), unitCode: 'MTK' } } : {}),
    offers: {
      '@type': 'Offer',
      price: Number(base.price),
      priceCurrency: 'RWF',
      availability: 'https://schema.org/InStock',
      url: canonical,
    },
  };
  return {
    title,
    description,
    canonical,
    image,
    type: 'website',
    jsonLd,
    publishedAt: base.publishedAt,
    updatedAt: base.updatedAt,
    listingType: base.listingType,
    verificationStatus: base.verificationStatus,
    isDemo: base.isDemo,
  };
};

export const buildSitemap = async () => {
  const [properties, agents] = await Promise.all([
    Property.findAll({
      where: { status: 'published' },
      attributes: ['slug', 'updatedAt'],
      order: [['updatedAt', 'DESC']],
      limit: 10000,
    }),
    User.findAll({
      where: { role: 'agent', agentStatus: 'approved', isActive: true },
      attributes: ['id', 'updatedAt'],
      limit: 2000,
    }),
  ]);
  const staticRoutes = [
    ['/', 'weekly', '1.0'],
    ['/properties', 'daily', '0.9'],
    ['/agents', 'weekly', '0.8'],
    ['/invest', 'monthly', '0.8'],
    ['/about', 'monthly', '0.6'],
    ['/trust', 'monthly', '0.6'],
    ['/contact', 'monthly', '0.5'],
    ['/kubaka', 'monthly', '0.5'],
    ['/privacy', 'yearly', '0.3'],
    ['/terms', 'yearly', '0.3'],
  ];
  const urls = [
    ...staticRoutes.map(([path, changefreq, priority]) => ({
      loc: absoluteUrl(path),
      changefreq,
      priority,
      lastmod: new Date().toISOString(),
    })),
    ...properties.map((property) => ({
      loc: absoluteUrl(`/properties/${property.slug}`),
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: property.updatedAt?.toISOString(),
    })),
    ...agents.map((agent) => ({
      loc: absoluteUrl(`/agents/${agent.id}`),
      changefreq: 'monthly',
      priority: '0.6',
      lastmod: agent.updatedAt?.toISOString(),
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (url) =>
        `  <url>\n    <loc>${escapeXml(url.loc)}</loc>\n${
          url.lastmod ? `    <lastmod>${escapeXml(url.lastmod)}</lastmod>\n` : ''
        }    <changefreq>${url.changefreq}</changefreq>\n    <priority>${url.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>`;
};

export const buildRobots = () =>
  `User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /dashboard/\nDisallow: /api/\nDisallow: /login\nDisallow: /register\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`;
