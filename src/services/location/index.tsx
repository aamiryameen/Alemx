import axios from 'axios';

export type LocationDataResponse = {
  place_id?: number;
  licence?: string;
  osm_type?: 'node';
  osm_id?: number;
  lat: string | null;
  lon: string | null;
  class?: string | null;
  type?: string | null;
  place_rank?: number | null;
  importance?: number | null;
  addresstype?: string | null;
  name: string | null;
  display_name?: string | null;
  address: {
    railway?: string | null;
    road?: string | null;
    neighbourhood?: string | null;
    suburb?: string | null;
    city: string | null;
    state: string | null;
    ISO3166_2_lvl4?: string | null;
    postcode?: string | null;
    country: string | null;
    country_code?: string | null;
  };
  extratags?: null | string;
  namedetails?: {
    ref?: string | null;
    name?: string | null;
    'name:en'?: string | null;
  };
  boundingbox?: [string | null, string | null, string | null, string | null];
};

export const fetchLocationData = async (
  latitude: number,
  longitude: number
) => {
  try {
    const response = await axios.get(
      'https://nominatim.openstreetmap.org/reverse',
      {
        params: {
          lat: latitude,
          lon: longitude,
          addressdetails: 1,
          extratags: 1,
          namedetails: 1,
          'accept-language': 'en',
          format: 'json'
        },
        headers: {
          'User-Agent': 'YourAppName/1.0 (your-email@example.com)'
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch location data');
  }
};
