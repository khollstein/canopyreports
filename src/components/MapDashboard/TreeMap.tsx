import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import { Site, Tree } from '../../types';

interface TreeMapProps {
  sites: Site[];
  trees: Tree[];
  selectedTree: Tree | null;
  selectedSite: Site | null;
  onTreeSelect: (tree: Tree) => void;
  onSiteSelect: (site: Site) => void;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  } | null;
}

export const TreeMap: React.FC<TreeMapProps> = ({
  sites,
  trees,
  selectedTree,
  selectedSite,
  onTreeSelect,
  onSiteSelect,
  bounds
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<mapboxgl.Map | null>(null);
  const prevSelectedTreeId = useRef<string | null>(null);
  const prevSelectedSiteId = useRef<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [initialBoundsSet, setInitialBoundsSet] = useState(false);

  const mapboxToken = 'pk.eyJ1IjoiY2Fub3B5Y29uc3VsdGluZyIsImEiOiJjbGtscXZwMmUwZGluM3RueXJlcTVicXFwIn0.Z1J0RhErh8KpyA7Q0CfHiQ';
  mapboxgl.accessToken = mapboxToken;

  const healthColors = useMemo(() => ({
    excellent: '#10B981', good: '#3B82F6', fair: '#F59E0B', poor: '#EF4444', default: '#6B7280'
  }), []);

  const getHealthStatusColor = useCallback((status: string) => {
    return healthColors[status?.toLowerCase() as keyof typeof healthColors] || healthColors.default;
  }, [healthColors]);

  const treeFeatures = useMemo(() => {
    return trees
      .filter(tree => tree.latitude != null && tree.longitude != null)
      .map(tree => ({
        type: 'Feature' as const,
        id: tree.id,
        geometry: { type: 'Point' as const, coordinates: [tree.longitude as number, tree.latitude as number] },
        properties: {
          treeId: tree.treeId || 'N/A',
          species: tree.species,
          health: tree.healthStatus,
          color: getHealthStatusColor(tree.healthStatus),
        }
      }));
  }, [trees, getHealthStatusColor]);

  const siteFeatures = useMemo(() => {
    const treeCounts = trees.reduce((acc, tree) => {
      acc[tree.siteId] = (acc[tree.siteId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return sites
      .filter(site => site.latitude != null && site.longitude != null)
      .map(site => ({
        type: 'Feature' as const,
        id: site.id,
        geometry: { type: 'Point' as const, coordinates: [site.longitude as number, site.latitude as number] },
        properties: {
          name: site.name,
          location: site.location,
          treeCount: treeCounts[site.id] || 0,
        }
      }));
  }, [sites, trees]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = new mapboxgl.Map({
      container: mapRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [0, 0],
      zoom: 1,
    });
    mapInstanceRef.current = map;
    map.on('load', () => setMapLoaded(true));
    return () => mapInstanceRef.current?.remove();
  }, []);

  // Initialize layers and event listeners
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapLoaded || !map) return;

    map.addSource('sites-source', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id' });
    map.addSource('trees-source', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id' });

    map.addLayer({
      id: 'sites-layer',
      type: 'circle',
      source: 'sites-source',
      paint: {
        'circle-radius': ['case', ['boolean', ['feature-state', 'selected'], false], 12, 10],
        'circle-color': '#3B82F6',
        'circle-stroke-width': ['case', ['boolean', ['feature-state', 'selected'], false], 3, 2],
        'circle-stroke-color': '#ffffff',
      }
    });

    map.addLayer({
      id: 'trees-layer',
      type: 'circle',
      source: 'trees-source',
      paint: {
        'circle-radius': ['case', ['boolean', ['feature-state', 'selected'], false], 8, 6],
        'circle-color': ['get', 'color'],
        'circle-stroke-width': ['case', ['boolean', ['feature-state', 'selected'], false], 3, 2],
        'circle-stroke-color': '#ffffff'
      }
    });

    const popup = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false
    });

    const handleMouseEnter = (e: mapboxgl.MapLayerMouseEvent, isTree: boolean) => {
      map.getCanvas().style.cursor = 'pointer';
      if (!e.features?.[0]) return;
      const props = e.features[0].properties;
      const coords = (e.features[0].geometry as any).coordinates.slice();
      const html = isTree
        ? `<div class="p-1"><h3 class="font-bold text-sm mb-1">Tree #${props?.treeId}</h3><p class="text-xs">${props?.species || 'Unknown'}</p></div>`
        : `<div class="p-1"><h3 class="font-bold text-sm mb-1">${props?.name}</h3><p class="text-xs">${props?.treeCount} trees</p></div>`;
      popup.setLngLat(coords).setHTML(html).addTo(map);
    };

    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    };

    map.on('click', 'trees-layer', e => {
      if (e.features?.[0]?.properties?.id) {
        const tree = trees.find(t => t.id === e.features![0].properties!.id);
        if (tree) onTreeSelect(tree);
      }
    });
    map.on('mouseenter', 'trees-layer', e => handleMouseEnter(e, true));
    map.on('mouseleave', 'trees-layer', handleMouseLeave);

    map.on('click', 'sites-layer', e => {
      if (e.features?.[0]?.properties?.id) {
        const site = sites.find(s => s.id === e.features![0].properties!.id);
        if (site) onSiteSelect(site);
      }
    });
    map.on('mouseenter', 'sites-layer', e => handleMouseEnter(e, false));
    map.on('mouseleave', 'sites-layer', handleMouseLeave);

  }, [mapLoaded, onTreeSelect, onSiteSelect, trees, sites]);

  // Update data in sources
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapLoaded || !map) return;
    (map.getSource('trees-source') as mapboxgl.GeoJSONSource)?.setData({ type: 'FeatureCollection', features: treeFeatures });
    (map.getSource('sites-source') as mapboxgl.GeoJSONSource)?.setData({ type: 'FeatureCollection', features: siteFeatures });
  }, [mapLoaded, treeFeatures, siteFeatures]);

  // Handle selection state changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapLoaded || !map || !map.isStyleLoaded()) return;

    if (prevSelectedTreeId.current) {
      map.removeFeatureState({ source: 'trees-source', id: prevSelectedTreeId.current }, 'selected');
    }
    if (selectedTree) {
      map.setFeatureState({ source: 'trees-source', id: selectedTree.id }, { selected: true });
    }
    prevSelectedTreeId.current = selectedTree?.id || null;

    if (prevSelectedSiteId.current) {
      map.removeFeatureState({ source: 'sites-source', id: prevSelectedSiteId.current }, 'selected');
    }
    if (selectedSite) {
      map.setFeatureState({ source: 'sites-source', id: selectedSite.id }, { selected: true });
    }
    prevSelectedSiteId.current = selectedSite?.id || null;
  }, [mapLoaded, selectedTree, selectedSite]);

  // Handle bounds changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapLoaded || !map || !bounds) return;
    if (!initialBoundsSet) {
      map.fitBounds([[bounds.west, bounds.south], [bounds.east, bounds.north]], { padding: 50, maxZoom: 15 });
      setInitialBoundsSet(true);
    }
  }, [mapLoaded, bounds, initialBoundsSet]);

  return (
    <div className="h-full relative">
      <div ref={mapRef} className="w-full h-full" />
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs z-10">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">Map Legend</h4>
        <div className="space-y-1">
          {Object.entries(healthColors).filter(([k]) => k !== 'default').map(([status, color]) => (
            <div key={status} className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full border border-white shadow-sm" style={{ backgroundColor: color }}></div>
              <span className="text-xs text-gray-700 capitalize">{status}</span>
            </div>
          ))}
        </div>
      </div>
      {(treeFeatures.length === 0 && siteFeatures.length === 0) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 pointer-events-none">
          <div className="bg-white rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">🌳</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Valid Locations</h3>
            <p className="text-sm text-gray-600">No trees or sites with valid coordinates found.</p>
          </div>
        </div>
      )}
    </div>
  );
};