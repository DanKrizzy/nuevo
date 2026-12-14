import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { formatPrice } from '../../lib/utils.js';

const KIGALI = [-1.9441, 30.0619];

const pinIcon = (label) =>
  L.divIcon({
    className: 'urugo-map-pin',
    html: `<span>${label}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) {
      map.setView(points[0], 13, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
  }, [map, points]);
  return null;
}

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

export default function MapView({ properties = [], className = '', height = '420px', single = null }) {
  const list = single ? [single] : properties;
  const points = list
    .map((property) => {
      const lat = Number(property.latitude ?? property.location?.latitude);
      const lng = Number(property.longitude ?? property.location?.longitude);
      return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
    })
    .filter(Boolean);

  const center = points[0] || KIGALI;

  return (
    <div
      className={className}
      style={{ height }}
      role="region"
      aria-label="Map of property locations"
    >
      <MapContainer
        center={center}
        zoom={points.length ? 12 : 11}
        scrollWheelZoom={false}
        className="h-full w-full overflow-hidden rounded-3xl"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.length > 1 ? <FitBounds points={points} /> : <Recenter center={center} zoom={13} />}
        {list.map((property) => {
          const lat = Number(property.latitude ?? property.location?.latitude);
          const lng = Number(property.longitude ?? property.location?.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
          return (
            <Marker
              key={property.id}
              position={[lat, lng]}
              icon={pinIcon(
                property.listingType === 'rent'
                  ? `RWF ${Math.round(Number(property.price) / 100000) / 10}M/mo`
                  : `RWF ${Math.round(Number(property.price) / 1000000)}M`
              )}
            >
              <Popup>
                <div className="min-w-44">
                  <p
                    className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-gold-dark"
                    data-no-translate
                  >
                    {property.location?.name || 'Rwanda'}
                  </p>
                  <p className="mt-1 font-semibold leading-snug text-forest-950" data-no-translate>
                    {property.title}
                  </p>
                  <p className="mt-1 text-xs text-charcoal/65">
                    {formatPrice(property.price, property.pricePeriod)}
                  </p>
                  <Link
                    to={`/properties/${property.slug}`}
                    className="mt-2 inline-block text-xs font-bold uppercase tracking-[0.12em] text-forest-800 underline-offset-4 hover:underline"
                  >
                    View property →
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
