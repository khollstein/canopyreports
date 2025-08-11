import { useMemo } from 'react';
import { Site } from '../types';

export const useMapBounds = (sites: Site[]) => {
  const mapBounds = useMemo(() => {
    const siteCoordinates: Array<{lat: number, lng: number}> = [];

    sites.forEach(site => {
      if (site.latitude != null && site.longitude != null) {
        const lat = Number(site.latitude);
        const lng = Number(site.longitude);

        if (!isNaN(lat) && !isNaN(lng) && isFinite(lat) && isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          siteCoordinates.push({ lat: site.latitude, lng: site.longitude });
        }
      }
    });

    if (siteCoordinates.length === 0) return null;

    const lats = siteCoordinates.map(coord => coord.lat);
    const lngs = siteCoordinates.map(coord => coord.lng);

    const bounds = {
      north: Math.max(...lats),
      south: Math.min(...lats),
      east: Math.max(...lngs),
      west: Math.min(...lngs)
    };

    if (!isFinite(bounds.north) || !isFinite(bounds.south) || !isFinite(bounds.east) || !isFinite(bounds.west)) {
      return null;
    }

    return bounds;
  }, [sites]);

  return mapBounds;
};
