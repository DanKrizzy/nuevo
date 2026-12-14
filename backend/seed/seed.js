import bcrypt from 'bcryptjs';
import sequelize from '../config/database.js';
import env from '../config/env.js';
import {
  User,
  Location,
  Category,
  Property,
  PropertyImage,
  Amenity,
  Favorite,
  SiteSetting,
  SubscriptionPlan,
} from '../models/index.js';
import { slugify } from '../utils/slug.js';

const U = (id, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
const P = (id, width = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
const WIKI_KIGALI =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/High_Angle_View_Of_Kigali_City_Street_on_November_29%2C_2018._Emmanuel_Kwizera.jpg/1280px-High_Angle_View_Of_Kigali_City_Street_on_November_29%2C_2018._Emmanuel_Kwizera.jpg';
const WIKI_HUYE =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/National_Museum_of_Rwanda_-_Butare_-_Flickr_-_Dave_Proffer_%284%29.jpg/1280px-National_Museum_of_Rwanda_-_Butare_-_Flickr_-_Dave_Proffer_%284%29.jpg';

const IMG = {
  hero: U('photo-1600596542815-ffad4c1539a9', 2400),
  villa1: U('photo-1613490493576-7fde63acd811'),
  villa2: U('photo-1600585154340-be6161a56a0c'),
  villa3: U('photo-1512917774080-9991f1c4c750'),
  house1: U('photo-1564013799919-ab600027ffc6'),
  house2: U('photo-1600047509807-ba8f99d2cdde'),
  house3: U('photo-1600585154526-990dced4db0d'),
  house4: U('photo-1600596542815-ffad4c1539a9'),
  house5: P(106399),
  house6: P(323780),
  house7: P(2102587),
  house8: P(259588),
  house9: P(259600),
  house10: P(271624),
  house11: P(280229),
  house12: P(1029599),
  house13: P(1396122),
  house14: P(276724),
  house15: P(2119713),
  interior1: U('photo-1600607687939-ce8a6c25118c'),
  interior2: U('photo-1600566753086-00f18fb6b3ea'),
  interior3: U('photo-1600607687920-4e2a09cf159d'),
  interior4: U('photo-1600210492486-724fe5c67fb0'),
  interior5: U('photo-1493809842364-78817add7ffb'),
  interior6: P(1571460),
  interior7: P(1643383),
  interior8: P(1080721),
  interior9: P(1457842),
  interior10: P(1571468),
  interior11: P(1918291),
  interior12: P(1732414),
  kitchen1: P(2062426),
  kitchen2: P(1080696),
  kitchen3: P(2724749),
  bath: P(6585756),
  office1: P(1181406),
  office2: P(380769),
  commercial: U('photo-1486406146926-c627a92ad1ab'),
  city1: P(325185),
  city2: P(466685),
  city3: P(681335),
  land1: U('photo-1500382017468-9049fed747ef'),
  land2: P(248060),
  land3: P(440731),
  land4: P(235725),
  hills1: P(417074),
  hills2: P(1402787),
  hills3: P(842711),
  africa: P(259165),
};

const locations = [
  {
    name: 'Kigali',
    district: 'Kigali City',
    city: 'Kigali',
    slug: 'kigali',
    description: 'Rwanda’s capital — a green, fast-moving city of hills, new districts and established neighbourhoods.',
    imageUrl: WIKI_KIGALI,
    imageCredit: 'Photo: Emmanuel Kwizera / Wikimedia Commons',
    latitude: -1.9441,
    longitude: 30.0619,
  },
  {
    name: 'Gasabo',
    district: 'Gasabo',
    city: 'Kigali',
    slug: 'gasabo',
    description: 'Home to Nyarutarama, Kacyiru, Kimironko and a broad mix of villas, apartments and family homes.',
    imageUrl: IMG.city1,
    imageCredit: 'Illustrative stock photograph',
    latitude: -1.9333,
    longitude: 30.1,
  },
  {
    name: 'Kicukiro',
    district: 'Kicukiro',
    city: 'Kigali',
    slug: 'kicukiro',
    description: 'A growing residential and commercial hub with townhouses, offices and access to the airport corridor.',
    imageUrl: IMG.city2,
    imageCredit: 'Illustrative stock photograph',
    latitude: -1.9833,
    longitude: 30.1,
  },
  {
    name: 'Nyarugenge',
    district: 'Nyarugenge',
    city: 'Kigali',
    slug: 'nyarugenge',
    description: 'The historic heart of Kigali, with a mix of established homes, offices and emerging redevelopment.',
    imageUrl: IMG.city3,
    imageCredit: 'Illustrative stock photograph',
    latitude: -1.9536,
    longitude: 30.0588,
  },
  {
    name: 'Musanze',
    district: 'Musanze',
    city: 'Musanze',
    slug: 'musanze',
    description: 'Gateway to Volcanoes National Park — cooler climate, tourism and a steady family housing market.',
    imageUrl: IMG.hills1,
    imageCredit: 'Illustrative stock photograph',
    latitude: -1.4998,
    longitude: 29.6349,
  },
  {
    name: 'Rubavu',
    district: 'Rubavu',
    city: 'Gisenyi',
    slug: 'rubavu',
    description: 'Lake Kivu shoreline living with holiday homes, hotels and growing leisure investment.',
    imageUrl: IMG.hills2,
    imageCredit: 'Illustrative stock photograph',
    latitude: -1.6779,
    longitude: 29.2564,
  },
  {
    name: 'Huye',
    district: 'Huye',
    city: 'Butare',
    slug: 'huye',
    description: 'A university town in the south with a strong rental market and quieter residential streets.',
    imageUrl: WIKI_HUYE,
    imageCredit: 'Photo: Dave Proffer / Wikimedia Commons',
    latitude: -2.5967,
    longitude: 29.7394,
  },
  {
    name: 'Rwamagana',
    district: 'Rwamagana',
    city: 'Rwamagana',
    slug: 'rwamagana',
    description: 'Eastern Province growth corridor with affordable land and easy access to Kigali.',
    imageUrl: IMG.hills3,
    imageCredit: 'Illustrative stock photograph',
    latitude: -1.9487,
    longitude: 30.4347,
  },
];

const categories = [
  { name: 'House', slug: 'house', icon: 'home', description: 'Detached and semi-detached family homes.' },
  { name: 'Apartment', slug: 'apartment', icon: 'building-2', description: 'Flats and serviced apartments.' },
  { name: 'Villa', slug: 'villa', icon: 'land-plot', description: 'Premium standalone residences.' },
  { name: 'Townhouse', slug: 'townhouse', icon: 'rows-3', description: 'Low-rise, community-style homes.' },
  { name: 'Land', slug: 'land', icon: 'mountain', description: 'Plots, farmland and development land.' },
  { name: 'Commercial', slug: 'commercial', icon: 'store', description: 'Retail, mixed-use and investment buildings.' },
  { name: 'Office', slug: 'office', icon: 'briefcase', description: 'Office suites and workspace.' },
  { name: 'New Development', slug: 'new-development', icon: 'layers', description: 'New-build and off-plan projects.' },
];

const amenities = [
  ['Secure parking', 'secure-parking', 'car'],
  ['Garden', 'garden', 'trees'],
  ['24/7 security', 'security', 'shield'],
  ['Water tank', 'water-tank', 'droplets'],
  ['Solar panels', 'solar', 'sun'],
  ['Fibre internet', 'internet', 'wifi'],
  ['Swimming pool', 'pool', 'waves'],
  ['Furnished', 'furnished', 'sofa'],
  ['Borehole', 'borehole', 'droplet'],
  ['Backup generator', 'generator', 'zap'],
  ['Balcony', 'balcony', 'building'],
  ['Tarmac access', 'tarmac', 'route'],
].map(([name, slug, icon]) => ({ name, slug, icon }));

const listings = [
  {
    title: 'Sunlit Villa with Private Garden in Nyarutarama',
    slug: 'sunlit-villa-private-garden-nyarutarama',
    description:
      'A calm, light-filled villa set behind a private gate in Nyarutarama. The living areas open onto a landscaped garden and pool terrace, with a separate family lounge and a generous kitchen. The main suite has a walk-in dressing area and a private balcony over the hills.\n\nThe home is presented with an illustrative gallery for this demo listing. Arrange a viewing to confirm finishes, dimensions and what is included.',
    listingType: 'sale',
    price: 850000000,
    category: 'villa',
    location: 'gasabo',
    neighborhood: 'Nyarutarama',
    address: 'Nyarutarama, Gasabo, Kigali',
    latitude: -1.935,
    longitude: 30.11,
    bedrooms: 5,
    bathrooms: 5,
    sizeSqm: 520,
    landSizeSqm: 900,
    buildingSizeSqm: 520,
    parkingSpaces: 3,
    yearBuilt: 2021,
    furnished: false,
    isFeatured: true,
    isLuxury: true,
    verificationStatus: 'verified',
    lister: 'agent',
    images: [IMG.villa1, IMG.interior1, IMG.kitchen1, IMG.bath, IMG.interior6],
    amenities: ['secure-parking', 'garden', 'security', 'pool', 'solar', 'internet', 'water-tank'],
  },
  {
    title: 'Contemporary Two-Bedroom Apartment in Kacyiru',
    slug: 'contemporary-two-bedroom-apartment-kacyiru',
    description:
      'A bright two-bedroom apartment moments from Kacyiru’s cafés and offices. Floor-to-ceiling windows bring in morning light, and the open kitchen connects to a compact dining space. The building has lift access, backup power and secure parking.\n\nThis is a demo listing with illustrative imagery. Confirm the exact unit, furnishings and service charges directly with the contact.',
    listingType: 'rent',
    price: 1200000,
    pricePeriod: 'month',
    category: 'apartment',
    location: 'gasabo',
    neighborhood: 'Kacyiru',
    address: 'Kacyiru, Gasabo, Kigali',
    latitude: -1.944,
    longitude: 30.09,
    bedrooms: 2,
    bathrooms: 2,
    sizeSqm: 110,
    parkingSpaces: 1,
    yearBuilt: 2020,
    furnished: true,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house13, IMG.interior6, IMG.interior7, IMG.kitchen2],
    amenities: ['secure-parking', 'security', 'internet', 'water-tank', 'generator', 'furnished'],
  },
  {
    title: 'Family Home with Panoramic Hill Views in Kimironko',
    slug: 'family-home-panoramic-hill-views-kimironko',
    description:
      'This four-bedroom home sits on a quiet residential street in Kimironko with long views across the hills. There is a shaded veranda, a fenced garden for children, and a service area to the rear. The main bedroom includes an en-suite and fitted wardrobes.\n\nDemo listing — imagery is illustrative. Dimensions and finishes must be confirmed on site.',
    listingType: 'sale',
    price: 180000000,
    category: 'house',
    location: 'gasabo',
    neighborhood: 'Kimironko',
    address: 'Kimironko, Gasabo, Kigali',
    latitude: -1.935,
    longitude: 30.13,
    bedrooms: 4,
    bathrooms: 3,
    sizeSqm: 260,
    landSizeSqm: 500,
    buildingSizeSqm: 260,
    parkingSpaces: 2,
    yearBuilt: 2018,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.villa2, IMG.interior2, IMG.interior9, IMG.kitchen3],
    amenities: ['secure-parking', 'garden', 'security', 'water-tank', 'tarmac'],
  },
  {
    title: 'Affordable Starter Home in Gisozi',
    slug: 'affordable-starter-home-gisozi',
    description:
      'A practical three-bedroom home for a first purchase or a small family. The layout keeps living and sleeping areas separate, with a modest garden and room for a kitchen extension. Access is via a tarmac road with public transport nearby.\n\nDemo listing — photos are illustrative and do not represent the actual property.',
    listingType: 'sale',
    price: 65000000,
    category: 'house',
    location: 'gasabo',
    neighborhood: 'Gisozi',
    address: 'Gisozi, Gasabo, Kigali',
    latitude: -1.925,
    longitude: 30.05,
    bedrooms: 3,
    bathrooms: 2,
    sizeSqm: 140,
    landSizeSqm: 300,
    buildingSizeSqm: 140,
    parkingSpaces: 1,
    yearBuilt: 2016,
    isAffordable: true,
    isFeatured: true,
    verificationStatus: 'verified',
    lister: 'owner',
    images: [IMG.house1, IMG.interior5, IMG.interior10, IMG.kitchen2],
    amenities: ['garden', 'water-tank', 'tarmac', 'security'],
  },
  {
    title: 'Modern Townhouse in Kicukiro Centre',
    slug: 'modern-townhouse-kicukiro-centre',
    description:
      'A low-maintenance townhouse in a small gated cluster close to Kicukiro Centre. Four bedrooms are arranged over two floors, with a private courtyard and shared visitor parking. The kitchen is fitted and the living room opens to a covered terrace.\n\nDemo listing with illustrative photography. Ask the contact for the current availability and fees.',
    listingType: 'sale',
    price: 220000000,
    category: 'townhouse',
    location: 'kicukiro',
    neighborhood: 'Kicukiro Centre',
    address: 'Kicukiro Centre, Kicukiro, Kigali',
    latitude: -1.9833,
    longitude: 30.105,
    bedrooms: 4,
    bathrooms: 4,
    sizeSqm: 240,
    landSizeSqm: 350,
    buildingSizeSqm: 240,
    parkingSpaces: 2,
    yearBuilt: 2022,
    isFeatured: true,
    verificationStatus: 'additional_documents',
    lister: 'agent',
    images: [IMG.villa3, IMG.interior3, IMG.interior11, IMG.kitchen1, IMG.bath],
    amenities: ['secure-parking', 'garden', 'security', 'internet', 'water-tank'],
  },
  {
    title: 'Signature Luxury Residence in Rebero',
    slug: 'signature-luxury-residence-rebero',
    description:
      'An architect-led residence on one of Rebero’s most private ridges. Double-height living spaces, a sculptural staircase and a long infinity-edge pool face the city. The principal suite occupies its own wing with a dressing room and outdoor shower.\n\nDemo listing: the gallery is illustrative. This is a showcase of the kind of premium inventory Urugo is designed to support.',
    listingType: 'sale',
    price: 1450000000,
    category: 'villa',
    location: 'kicukiro',
    neighborhood: 'Rebero',
    address: 'Rebero, Kicukiro, Kigali',
    latitude: -1.97,
    longitude: 30.08,
    bedrooms: 6,
    bathrooms: 7,
    sizeSqm: 780,
    landSizeSqm: 1500,
    buildingSizeSqm: 780,
    parkingSpaces: 4,
    yearBuilt: 2023,
    isFeatured: true,
    isLuxury: true,
    verificationStatus: 'verified',
    lister: 'agent',
    images: [IMG.villa3, IMG.interior1, IMG.interior4, IMG.kitchen3, IMG.bath],
    amenities: ['secure-parking', 'garden', 'security', 'pool', 'solar', 'generator', 'internet'],
  },
  {
    title: 'Mixed-Use Commercial Building in Gikondo',
    slug: 'mixed-use-commercial-building-gikondo',
    description:
      'A four-level commercial building with ground-floor retail and flexible office floors above. The property includes a rear service yard, lift, and parking for visitors. Suitable for an owner-occupier or an income-focused investor.\n\nDemo listing. Financials, tenancy and title details are not published; request verified information before proceeding.',
    listingType: 'sale',
    price: 950000000,
    category: 'commercial',
    location: 'kicukiro',
    neighborhood: 'Gikondo',
    address: 'Gikondo, Kicukiro, Kigali',
    latitude: -1.97,
    longitude: 30.07,
    bedrooms: 0,
    bathrooms: 4,
    sizeSqm: 1200,
    landSizeSqm: 800,
    buildingSizeSqm: 1200,
    parkingSpaces: 10,
    yearBuilt: 2019,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.commercial, IMG.office1, IMG.office2, IMG.city2],
    amenities: ['secure-parking', 'security', 'generator', 'internet', 'tarmac'],
  },
  {
    title: 'Prime Residential Plot in Nyarugenge',
    slug: 'prime-residential-plot-nyarugenge',
    description:
      'A serviced residential plot with a gentle slope and road frontage in Nyarugenge. Utilities are available nearby and the neighbourhood is largely built-up. Buyers should independently confirm zoning, plot coverage and title status.\n\nDemo listing — the image is illustrative and not a survey of this parcel. Use the KUBAKA guide to plan your due diligence.',
    listingType: 'sale',
    price: 120000000,
    category: 'land',
    location: 'nyarugenge',
    neighborhood: 'Nyarugenge',
    address: 'Nyarugenge, Kigali',
    latitude: -1.96,
    longitude: 30.06,
    sizeSqm: 600,
    landSizeSqm: 600,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'owner',
    images: [IMG.land1, IMG.land2, IMG.land3, IMG.land4],
    amenities: ['tarmac', 'water-tank'],
  },
  {
    title: 'Affordable Land with Tarmac Access in Rwamagana',
    slug: 'affordable-land-tarmac-access-rwamagana',
    description:
      'An entry-level plot in Rwamagana with direct tarmac access and a growing residential neighbourhood. Ideal for a phased owner-build, subject to zoning and permit checks.\n\nDemo listing with an illustrative landscape photograph. Confirm parcel size, boundaries and documentation with the contact.',
    listingType: 'sale',
    price: 35000000,
    category: 'land',
    location: 'rwamagana',
    neighborhood: 'Kigabiro',
    address: 'Kigabiro, Rwamagana',
    latitude: -1.9487,
    longitude: 30.4347,
    sizeSqm: 800,
    landSizeSqm: 800,
    isAffordable: true,
    verificationStatus: 'pending',
    lister: 'owner',
    images: [IMG.land2, IMG.land3, IMG.land4, IMG.land1],
    amenities: ['tarmac'],
  },
  {
    title: 'Volcano-View Family House in Musanze',
    slug: 'volcano-view-family-house-musanze',
    description:
      'A comfortable family house on the edge of Musanze with views toward the volcanoes. Four bedrooms, a large kitchen and a covered outdoor area make it practical for family life or a long-term rental. The garden has mature trees and space for a vegetable plot.\n\nDemo listing — imagery is illustrative. Request a viewing to confirm the outlook and condition.',
    listingType: 'sale',
    price: 95000000,
    category: 'house',
    location: 'musanze',
    neighborhood: 'Muhoza',
    address: 'Muhoza, Musanze',
    latitude: -1.4998,
    longitude: 29.6349,
    bedrooms: 4,
    bathrooms: 3,
    sizeSqm: 220,
    landSizeSqm: 600,
    buildingSizeSqm: 220,
    parkingSpaces: 2,
    yearBuilt: 2017,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house2, IMG.interior6, IMG.interior12, IMG.kitchen2],
    amenities: ['secure-parking', 'garden', 'water-tank', 'solar', 'tarmac'],
  },
  {
    title: 'Lake-View Villa in Rubavu',
    slug: 'lake-view-villa-rubavu',
    description:
      'A relaxed lakeside villa with wide terraces and a lawn that runs toward the water. Five bedrooms, an open-plan living area and a separate guest suite make it suitable as a family retreat or a small hospitality investment.\n\nDemo listing. Lake access, licensing and title details must be independently verified.',
    listingType: 'sale',
    price: 320000000,
    category: 'villa',
    location: 'rubavu',
    neighborhood: 'Gisenyi',
    address: 'Gisenyi, Rubavu',
    latitude: -1.6779,
    longitude: 29.2564,
    bedrooms: 5,
    bathrooms: 5,
    sizeSqm: 420,
    landSizeSqm: 1000,
    buildingSizeSqm: 420,
    parkingSpaces: 3,
    yearBuilt: 2020,
    isLuxury: true,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house3, IMG.interior3, IMG.interior7, IMG.kitchen1, IMG.bath],
    amenities: ['secure-parking', 'garden', 'security', 'internet', 'generator', 'water-tank'],
  },
  {
    title: 'Garden Apartment Near Huye Centre',
    slug: 'garden-apartment-near-huye-centre',
    description:
      'A two-bedroom ground-floor apartment with a small private garden, a short walk from Huye’s shops and university routes. A sensible entry point for a rental investor or a first home.\n\nDemo listing — illustrative imagery. Confirm service charges and tenancy rules with the listing contact.',
    listingType: 'sale',
    price: 45000000,
    category: 'apartment',
    location: 'huye',
    neighborhood: 'Ngoma',
    address: 'Ngoma, Huye',
    latitude: -2.5967,
    longitude: 29.7394,
    bedrooms: 2,
    bathrooms: 2,
    sizeSqm: 95,
    parkingSpaces: 1,
    yearBuilt: 2015,
    isAffordable: true,
    verificationStatus: 'pending',
    lister: 'owner',
    images: [IMG.house8, IMG.interior8, IMG.interior6, IMG.kitchen3],
    amenities: ['garden', 'security', 'water-tank', 'internet'],
  },
  {
    title: 'Furnished Apartment for Rent in Remera',
    slug: 'furnished-apartment-rent-remera',
    description:
      'A furnished three-bedroom apartment in Remera with a bright living room, fitted kitchen and balcony. The building is close to schools, shops and the airport road. Available for a minimum twelve-month lease.\n\nDemo listing. Rental terms and availability are illustrative until confirmed by the contact.',
    listingType: 'rent',
    price: 850000,
    pricePeriod: 'month',
    category: 'apartment',
    location: 'gasabo',
    neighborhood: 'Remera',
    address: 'Remera, Gasabo, Kigali',
    latitude: -1.955,
    longitude: 30.11,
    bedrooms: 3,
    bathrooms: 2,
    sizeSqm: 130,
    parkingSpaces: 1,
    yearBuilt: 2019,
    furnished: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house9, IMG.interior9, IMG.interior11, IMG.kitchen2],
    amenities: ['secure-parking', 'security', 'internet', 'furnished', 'water-tank', 'balcony'],
  },
  {
    title: 'Grade-A Office Suite in Kiyovu',
    slug: 'grade-a-office-suite-kiyovu',
    description:
      'A fitted office suite in Kiyovu with a reception area, two meeting rooms and an open workspace for twelve desks. The building offers lift access, backup power and secure basement parking.\n\nDemo listing — space plan is illustrative. Request a site inspection and current service-charge schedule.',
    listingType: 'rent',
    price: 2500000,
    pricePeriod: 'month',
    category: 'office',
    location: 'nyarugenge',
    neighborhood: 'Kiyovu',
    address: 'Kiyovu, Nyarugenge, Kigali',
    latitude: -1.95,
    longitude: 30.065,
    bedrooms: 0,
    bathrooms: 2,
    sizeSqm: 240,
    parkingSpaces: 4,
    yearBuilt: 2018,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.office1, IMG.office2, IMG.city1, IMG.commercial],
    amenities: ['secure-parking', 'security', 'internet', 'generator', 'tarmac'],
  },
  {
    title: 'Development Land in Nyarutarama',
    slug: 'development-land-nyarutarama',
    description:
      'A large plot in Nyarutarama suited to a single substantial residence or a small gated development, subject to zoning and approvals. The site has road frontage and views across the valley.\n\nDemo listing. The photograph is illustrative and not a survey. Commission an independent survey and title check before purchase.',
    listingType: 'sale',
    price: 400000000,
    category: 'land',
    location: 'gasabo',
    neighborhood: 'Nyarutarama',
    address: 'Nyarutarama, Gasabo, Kigali',
    latitude: -1.94,
    longitude: 30.115,
    sizeSqm: 1000,
    landSizeSqm: 1000,
    isFeatured: true,
    verificationStatus: 'additional_documents',
    lister: 'agent',
    images: [IMG.land3, IMG.land2, IMG.land1, IMG.land4],
    amenities: ['tarmac', 'water-tank'],
  },
  {
    title: 'Modern Family Home in Kanombe',
    slug: 'modern-family-home-kanombe',
    description:
      'A recently completed four-bedroom home in Kanombe with a double garage and a private garden. The ground floor is open-plan, with a separate utility room and guest WC. Upstairs, the main suite has a dressing area and en-suite bathroom.\n\nDemo listing with illustrative images. Confirm the specification and legal details with the contact.',
    listingType: 'sale',
    price: 150000000,
    category: 'house',
    location: 'kicukiro',
    neighborhood: 'Kanombe',
    address: 'Kanombe, Kicukiro, Kigali',
    latitude: -1.965,
    longitude: 30.14,
    bedrooms: 4,
    bathrooms: 3,
    sizeSqm: 230,
    landSizeSqm: 450,
    buildingSizeSqm: 230,
    parkingSpaces: 2,
    yearBuilt: 2022,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house10, IMG.interior10, IMG.interior12, IMG.kitchen3],
    amenities: ['secure-parking', 'garden', 'security', 'water-tank', 'tarmac'],
  },
  {
    title: 'New Residential Development in Kibagabaga',
    slug: 'new-residential-development-kibagabaga',
    description:
      'A limited collection of five-bedroom homes in Kibagabaga, designed around a shared landscaped courtyard. Each home has a private garden, covered parking and a flexible ground-floor room that can work as a study or guest suite.\n\nDemo listing for a pipeline-style project. Availability, pricing and completion dates are illustrative.',
    listingType: 'sale',
    price: 275000000,
    category: 'new-development',
    location: 'gasabo',
    neighborhood: 'Kibagabaga',
    address: 'Kibagabaga, Gasabo, Kigali',
    latitude: -1.93,
    longitude: 30.12,
    bedrooms: 5,
    bathrooms: 4,
    sizeSqm: 300,
    landSizeSqm: 600,
    buildingSizeSqm: 300,
    parkingSpaces: 2,
    yearBuilt: 2026,
    isNewDevelopment: true,
    isFeatured: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house7, IMG.interior2, IMG.interior5, IMG.kitchen1],
    amenities: ['secure-parking', 'garden', 'security', 'solar', 'internet', 'tarmac'],
  },
  {
    title: 'Affordable Two-Bedroom Home in Nyamirambo',
    slug: 'affordable-two-bedroom-home-nyamirambo',
    description:
      'A compact two-bedroom home in Nyamirambo with a small yard and easy access to markets and transport. Suited to a first purchase, a downsize or a straightforward rental.\n\nDemo listing — illustrative images. Verify the condition and documentation in person.',
    listingType: 'sale',
    price: 38000000,
    category: 'house',
    location: 'nyarugenge',
    neighborhood: 'Nyamirambo',
    address: 'Nyamirambo, Nyarugenge, Kigali',
    latitude: -1.97,
    longitude: 30.05,
    bedrooms: 2,
    bathrooms: 1,
    sizeSqm: 85,
    landSizeSqm: 150,
    buildingSizeSqm: 85,
    parkingSpaces: 0,
    yearBuilt: 2012,
    isAffordable: true,
    verificationStatus: 'verified',
    lister: 'owner',
    images: [IMG.house11, IMG.interior4, IMG.interior8, IMG.kitchen2],
    amenities: ['water-tank', 'tarmac'],
  },
  {
    title: 'Tranquil Villa in Gacuriro',
    slug: 'tranquil-villa-gacuriro',
    description:
      'A private, well-proportioned villa in Gacuriro with a mature garden and covered outdoor dining. Living spaces are arranged around a central hallway, with a large kitchen and a family room that opens to the lawn.\n\nDemo listing with illustrative photography. Contact the listing agent to discuss the actual property and viewing arrangements.',
    listingType: 'sale',
    price: 480000000,
    category: 'villa',
    location: 'gasabo',
    neighborhood: 'Gacuriro',
    address: 'Gacuriro, Gasabo, Kigali',
    latitude: -1.92,
    longitude: 30.1,
    bedrooms: 5,
    bathrooms: 4,
    sizeSqm: 450,
    landSizeSqm: 800,
    buildingSizeSqm: 450,
    parkingSpaces: 3,
    yearBuilt: 2019,
    isLuxury: true,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.house12, IMG.interior1, IMG.interior6, IMG.bath, IMG.kitchen2],
    amenities: ['secure-parking', 'garden', 'security', 'solar', 'water-tank', 'internet'],
  },
  {
    title: 'Serviced Office Floor in Nyarugenge',
    slug: 'serviced-office-floor-nyarugenge',
    description:
      'A full office floor available for lease in Nyarugenge with reception, two meeting rooms and a kitchenette. The floor can be configured for 30–40 desks and has good natural light on three sides.\n\nDemo listing. Fit-out, lease terms and availability are illustrative and subject to confirmation.',
    listingType: 'rent',
    price: 3200000,
    pricePeriod: 'month',
    category: 'office',
    location: 'nyarugenge',
    neighborhood: 'Nyarugenge',
    address: 'Nyarugenge, Kigali',
    latitude: -1.95,
    longitude: 30.055,
    bedrooms: 0,
    bathrooms: 3,
    sizeSqm: 400,
    parkingSpaces: 6,
    yearBuilt: 2017,
    verificationStatus: 'pending',
    lister: 'agent',
    images: [IMG.office2, IMG.office1, IMG.city3, IMG.commercial],
    amenities: ['secure-parking', 'security', 'internet', 'generator'],
  },
];

const settings = [
  ['site_name', 'Urugo', 'Platform name'],
  ['hero_eyebrow', 'Rwanda’s property marketplace', 'Hero eyebrow'],
  ['hero_headline', 'Find Your Place in Rwanda.', 'Hero headline'],
  [
    'hero_subheadline',
    'Discover verified properties, explore investment opportunities, and find your next home across Rwanda.',
    'Hero supporting text',
  ],
  ['contact_email', 'hello@urugo.example', 'Public contact email (placeholder)'],
  ['contact_phone', '', 'Public contact phone'],
  ['whatsapp_number', '', 'WhatsApp number in international format, digits only'],
  ['verification_note', 'Verification is a document-workflow status, not a government guarantee.', 'Verification disclaimer'],
  ['demo_note', 'Demo listings use illustrative stock photography and are not real properties for sale.', 'Demo listing disclaimer'],
];

const run = async () => {
  if (env.nodeEnv === 'production') {
    console.error('✗ Seeding is blocked in production.');
    process.exit(1);
  }

  try {
    await sequelize.authenticate();
    console.log('✓ Connected to MySQL');

    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.sync({ force: true });
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✓ Schema recreated');

    const passwordHash = await bcrypt.hash('Password123!', 12);
    const users = await User.bulkCreate(
      [
        {
          firstName: 'Aline',
          lastName: 'Mukamana',
          email: 'admin@urugo.rw',
          phone: '+250788000001',
          passwordHash,
          role: 'admin',
          agentStatus: 'approved',
          isActive: true,
        },
        {
          firstName: 'Eric',
          lastName: 'Nshimiyimana',
          email: 'agent@urugo.rw',
          phone: '+250788000002',
          passwordHash,
          role: 'agent',
          agentStatus: 'approved',
          company: 'Urugo Partner Agency (demo)',
          licenseNumber: 'DEMO-AGENT-001',
          bio: 'Demo agent account for development. Replace with a real, verified professional before launch.',
          isActive: true,
        },
        {
          firstName: 'Claudine',
          lastName: 'Uwase',
          email: 'owner@urugo.rw',
          phone: '+250788000003',
          passwordHash,
          role: 'owner',
          agentStatus: 'approved',
          isActive: true,
        },
        {
          firstName: 'Patrick',
          lastName: 'Habimana',
          email: 'buyer@urugo.rw',
          phone: '+250788000004',
          passwordHash,
          role: 'buyer',
          agentStatus: 'approved',
          isActive: true,
        },
      ],
      { returning: true }
    );

    const admin = users.find((user) => user.role === 'admin');
    const agent = users.find((user) => user.role === 'agent');
    const owner = users.find((user) => user.role === 'owner');
    const buyer = users.find((user) => user.role === 'buyer');
    console.log(`✓ Users created (${users.length}) — demo password: Password123!`);

    const locationRows = await Location.bulkCreate(
      locations.map((location) => ({ ...location, isFeatured: true })),
      { returning: true }
    );
    const locationsBySlug = Object.fromEntries(locationRows.map((location) => [location.slug, location]));
    console.log(`✓ Locations created (${locationRows.length})`);

    const categoryRows = await Category.bulkCreate(
      categories.map((category) => ({
        ...category,
        imageUrl:
          category.slug === 'land'
            ? IMG.land1
            : category.slug === 'commercial' || category.slug === 'office'
              ? IMG.commercial
              : category.slug === 'apartment'
                ? IMG.house13
                : category.slug === 'new-development'
                  ? IMG.house7
                  : IMG.villa1,
      })),
      { returning: true }
    );
    const categoriesBySlug = Object.fromEntries(categoryRows.map((category) => [category.slug, category]));
    console.log(`✓ Categories created (${categoryRows.length})`);

    const amenityRows = await Amenity.bulkCreate(amenities, { returning: true });
    const amenitiesBySlug = Object.fromEntries(amenityRows.map((amenity) => [amenity.slug, amenity]));
    console.log(`✓ Amenities created (${amenityRows.length})`);

    const now = Date.now();
    let order = 0;
    for (const item of listings) {
      const location = locationsBySlug[item.location];
      const category = categoriesBySlug[item.category];
      if (!location || !category) throw new Error(`Missing location/category for ${item.title}`);

      const listerIsAgent = item.lister === 'agent';
      const property = await Property.create({
        title: item.title,
        slug: item.slug || slugify(item.title),
        description: item.description,
        listingType: item.listingType,
        price: item.price,
        pricePeriod: item.pricePeriod || (item.listingType === 'rent' ? 'month' : 'total'),
        categoryId: category.id,
        locationId: location.id,
        ownerId: listerIsAgent ? agent.id : owner.id,
        agentId: listerIsAgent ? agent.id : null,
        address: item.address,
        neighborhood: item.neighborhood,
        latitude: item.latitude,
        longitude: item.longitude,
        bedrooms: item.bedrooms || 0,
        bathrooms: item.bathrooms || 0,
        sizeSqm: item.sizeSqm || null,
        landSizeSqm: item.landSizeSqm || null,
        buildingSizeSqm: item.buildingSizeSqm || null,
        parkingSpaces: item.parkingSpaces || 0,
        yearBuilt: item.yearBuilt || null,
        furnished: Boolean(item.furnished),
        contactPhone: listerIsAgent ? '+250788000002' : '+250788000003',
        status: 'published',
        verificationStatus: item.verificationStatus || 'pending',
        isFeatured: Boolean(item.isFeatured),
        isLuxury: Boolean(item.isLuxury),
        isAffordable: Boolean(item.isAffordable),
        isNewDevelopment: Boolean(item.isNewDevelopment),
        isDemo: true,
        viewCount: 40 + ((order * 37) % 320),
        publishedAt: new Date(now - order * 36 * 60 * 60 * 1000),
      });

      await PropertyImage.bulkCreate(
        item.images.map((url, index) => ({
          propertyId: property.id,
          url,
          caption: index === 0 ? `${item.neighborhood} — illustrative image` : null,
          sortOrder: index,
          isCover: index === 0,
        }))
      );

      const propertyAmenities = item.amenities
        .map((slug) => amenitiesBySlug[slug])
        .filter(Boolean);
      if (propertyAmenities.length) await property.setAmenities(propertyAmenities);

      order += 1;
    }
    console.log(`✓ Properties created (${listings.length}) — all labelled demo`);

    const allProperties = await Property.findAll({ order: [['id', 'ASC']] });
    await Favorite.bulkCreate([
      { userId: buyer.id, propertyId: allProperties[0].id },
      { userId: buyer.id, propertyId: allProperties[3].id },
      { userId: buyer.id, propertyId: allProperties[4].id },
    ]);

    await SiteSetting.bulkCreate(
      settings.map(([key, value, label]) => ({ key, value, label, isPublic: true }))
    );

    await SubscriptionPlan.bulkCreate([
      {
        code: 'starter',
        name: 'Starter',
        audience: 'agent',
        priceRwf: 0,
        interval: 'month',
        sortOrder: 0,
        features: [
          'Up to 3 active listings',
          'Standard enquiry inbox',
          'Basic listing performance',
        ],
      },
      {
        code: 'professional',
        name: 'Professional',
        audience: 'agent',
        priceRwf: 25000,
        interval: 'month',
        sortOrder: 1,
        features: [
          'Up to 15 active listings',
          'Featured listing credits',
          'Advanced performance insights',
          'Priority enquiry routing',
        ],
      },
      {
        code: 'agency',
        name: 'Agency',
        audience: 'agency',
        priceRwf: 75000,
        interval: 'month',
        sortOrder: 2,
        features: [
          'Multiple team seats',
          'Agency profile and listing showcase',
          'Promoted listing credits',
          'Priority support',
        ],
      },
    ]);
    console.log('✓ Subscription plans created (payments disabled)');
    console.log('✓ Site settings created');
    console.log('✓ Favorites created for the demo buyer');
    console.log('\nDemo accounts:');
    console.log('  admin@urugo.rw / Password123!');
    console.log('  agent@urugo.rw / Password123!');
    console.log('  owner@urugo.rw / Password123!');
    console.log('  buyer@urugo.rw / Password123!');
    console.log('\n⚠ All listings are demo records. Replace imagery and demo contacts before launch.');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('✗ Seed failed:', error);
    process.exit(1);
  }
};

run();
