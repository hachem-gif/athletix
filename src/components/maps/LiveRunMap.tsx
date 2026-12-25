import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  Map as GoogleMap,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation } from 'lucide-react';
import { GpsPoint, Language, ThemeMode } from '../../types';

interface RouteOverlayProps {
  points: GpsPoint[];
  accentColor?: string;
}

interface GmpPolylineInstance {
  setMap: (map: unknown | null) => void;
  setPath: (path: { lat: number; lng: number }[]) => void;
  setOptions: (opts: { strokeColor: string }) => void;
}

interface GmpMapsNamespace {
  Polyline?: new (opts: {
    path: { lat: number; lng: number }[];
    geodesic: boolean;
    strokeColor: string;
    strokeOpacity: number;
    strokeWeight: number;
  }) => GmpPolylineInstance;
  LatLngBounds?: new () => { extend: (pt: { lat: number; lng: number }) => void };
}

function getGoogleMaps(): GmpMapsNamespace | undefined {
  return (window as unknown as { google?: { maps?: GmpMapsNamespace } }).google?.maps;
}

const RoutePolylineOverlay: React.FC<RouteOverlayProps> = ({ points, accentColor = '#A3FF12' }) => {
  const map = useMap();
  const polylineRef = useRef<GmpPolylineInstance | null>(null);

  useEffect(() => {
    const gmaps = getGoogleMaps();
    if (!map || !gmaps?.Polyline) return;

    const path = points.map((p) => ({ lat: p.lat, lng: p.lng }));

    if (!polylineRef.current) {
      polylineRef.current = new gmaps.Polyline({
        path,
        geodesic: true,
        strokeColor: accentColor,
        strokeOpacity: 0.95,
        strokeWeight: 5,
      });
      polylineRef.current.setMap(map);
    } else {
      polylineRef.current.setPath(path);
      polylineRef.current.setOptions({ strokeColor: accentColor });
    }

    if (path.length === 1) {
      map.panTo(path[0]);
      if ((map.getZoom() ?? 0) < 15) map.setZoom(16);
    } else if (path.length >= 2 && gmaps.LatLngBounds) {
      const bounds = new gmaps.LatLngBounds();
      path.forEach((pt) => bounds.extend(pt));
      map.fitBounds(bounds, { top: 44, bottom: 44, left: 44, right: 44 });
    }
  }, [map, points, accentColor]);

  useEffect(() => {
    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };
  }, []);

  return null;
};

interface LiveRunMapProps {
  points: GpsPoint[];
  theme: ThemeMode;
  lang: Language;
  heightClass?: string;
  hideStartEnd?: boolean;
  isLive?: boolean;
  label?: string;
}

export const LiveRunMap: React.FC<LiveRunMapProps> = ({
  points,
  theme,
  lang,
  heightClass = 'h-72 sm:h-80',
  hideStartEnd = false,
  isLive = false,
  label,
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();
  const [quotaError, setQuotaError] = useState(false);

  useEffect(() => {
    const onQuota = () => setQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Optional privacy masking for saved/shared views
  const displayPoints = useMemo(() => {
    if (!hideStartEnd || points.length < 6) return points;
    return points.slice(1, points.length - 1);
  }, [points, hideStartEnd]);

  const startPt = displayPoints[0];
  const latestPt = displayPoints[displayPoints.length - 1];
  const center = latestPt
    ? { lat: latestPt.lat, lng: latestPt.lng }
    : { lat: 33.5731, lng: -7.5898 }; // Neutral default city view until GPS locks

  if (!apiKey || quotaError) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-[#0D1014] flex flex-col items-center justify-center p-6 text-center gap-3`}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#A3FF12]/15 text-[#497B00] dark:text-[#A3FF12] flex items-center justify-center">
          <MapPin className="w-6 h-6" />
        </div>
        <div className="space-y-1 max-w-sm">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {quotaError
              ? lang === 'ar'
                ? 'تم بلوغ حد استخدام الخريطة مؤقتاً'
                : lang === 'fr'
                ? 'Quota de carte temporairement atteint'
                : 'Map quota temporarily reached'
              : lang === 'ar'
              ? 'معاينة خريطة GPS المباشرة'
              : lang === 'fr'
              ? 'Aperçu de la carte GPS'
              : 'Live GPS Map View'}
          </p>
          <p className="text-xs text-slate-600 dark:text-[#8E98A4] leading-relaxed">
            {displayPoints.length > 0
              ? lang === 'ar'
                ? `تم تسجيل ${displayPoints.length} نقطة GPS حقيقية على هذا المسار.`
                : lang === 'fr'
                ? `${displayPoints.length} points GPS réels enregistrés sur ce parcours.`
                : `${displayPoints.length} real GPS points recorded on this route.`
              : lang === 'ar'
              ? 'يتطلب عرض الخريطة التفاعلية مفتاح Google Maps API صالحاً.'
              : lang === 'fr'
              ? 'Une clé Google Maps API active est requise pour afficher la carte interactive.'
              : 'An active Google Maps API key is required to render the interactive map.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-slate-200 dark:bg-[#0D1014]`}
    >
      <APIProvider apiKey={apiKey}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          defaultZoom={latestPt ? 15 : 12}
          colorScheme={theme === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT}
          gestureHandling="greedy"
          disableDefaultUI={false}
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          style={{ width: '100%', height: '100%' }}
        >
          {displayPoints.length > 0 && (
            <RoutePolylineOverlay points={displayPoints} accentColor={theme === 'dark' ? '#A3FF12' : '#4D7C0F'} />
          )}

          {startPt && (
            <AdvancedMarker position={{ lat: startPt.lat, lng: startPt.lng }} title="Start">
              <Pin background="#0EA5E9" glyphColor="#FFFFFF" borderColor="#0369A1" scale={0.9} />
            </AdvancedMarker>
          )}

          {latestPt && displayPoints.length > 1 && (
            <AdvancedMarker
              position={{ lat: latestPt.lat, lng: latestPt.lng }}
              title={isLive ? 'Current position' : 'Finish'}
            >
              <Pin background="#A3FF12" glyphColor="#07080A" borderColor="#365314" scale={1.0} />
            </AdvancedMarker>
          )}
        </GoogleMap>
      </APIProvider>

      <div className="pointer-events-none absolute top-3 start-3 flex items-center gap-1.5 rounded-xl bg-white/90 dark:bg-[#0B0E12]/85 backdrop-blur-md border border-black/10 dark:border-white/10 px-3 py-1.5 text-[11px] font-bold text-slate-900 dark:text-white">
        <Navigation className="w-3.5 h-3.5 text-[#4D7C0F] dark:text-[#A3FF12]" />
        <span>
          {label ??
            (displayPoints.length > 0
              ? `${displayPoints.length} GPS pts`
              : lang === 'ar'
              ? 'بانتظار إشارة GPS'
              : lang === 'fr'
              ? 'En attente du GPS'
              : 'Waiting for GPS')}
        </span>
      </div>
    </div>
  );
};
