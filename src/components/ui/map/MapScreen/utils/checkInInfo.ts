const pad = (value: number): string => String(value).padStart(2, "0");

/** Local HH:MM of an ISO timestamp. */
export const formatStartTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** Planned duration in seconds as "1h", "45 min" or "1h 30 min". */
export const formatFlightTime = (seconds: number): string => {
  const totalMinutes = Math.round(
    (Number.isFinite(seconds) ? Math.max(0, seconds) : 0) / 60,
  );
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes} min`;
};

export const formatDistance = (meters: number): string =>
  meters >= 1000 ? `${Number((meters / 1000).toFixed(2))}km` : `${meters}m`;
