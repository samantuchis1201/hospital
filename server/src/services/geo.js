function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function sortHospitalsByDistance(hospitals, userLat, userLng) {
  const hasCoords = Number.isFinite(Number(userLat)) && Number.isFinite(Number(userLng));
  const refLat = hasCoords ? Number(userLat) : 19.4326; // CDMX centro como referencia default
  const refLng = hasCoords ? Number(userLng) : -99.1332;
  return hospitals
    .map(h => ({
      ...h,
      distance_km: haversineKm(refLat, refLng, h.lat, h.lng),
      distance_estimated: !hasCoords,
    }))
    .sort((a, b) => a.distance_km - b.distance_km);
}

module.exports = { haversineKm, sortHospitalsByDistance };
