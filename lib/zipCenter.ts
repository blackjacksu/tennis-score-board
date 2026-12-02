import "server-only";
import centers from "./data/zcta-centers.json";

// 2024 US Census national ZCTA Gazetteer, INTPTLAT and INTPTLONG.
// https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip
export function zipCenter(zip?: string | null): [number,number] | null {
  if (!zip || !/^\d{5}$/.test(zip)) return null;
  const point = (centers as Record<string,number[]>)[zip];
  return point ? [point[0],point[1]] : null;
}
