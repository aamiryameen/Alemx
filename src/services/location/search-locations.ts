import axios from 'axios';

export interface SearchLocationsData {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  class: string;
  type: string;
  place_rank: number;
  importance: number;
  addresstype: string;
  name: string;
  display_name: string;
  address: {
    wood?: string;
    town?: string;
    county?: string;
    state?: string;
    'ISO3166-2-lvl4'?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
  extratags: null | Record<string, any>;
  boundingbox: [string, string, string, string];
}

export async function searchLocations(name: string) {
  const res = await axios.get(
    `https://nominatim.openstreetmap.org/search?q=${name}&format=json&addressdetails=1&accept-language=en&limit=1000&extratags=1`,
    {
      headers: {
        'User-Agent': 'YourAppName/1.0 (your@email.com)',
        Accept: 'application/json'
      }
    }
  );
  return res.data as SearchLocationsData[];
}
