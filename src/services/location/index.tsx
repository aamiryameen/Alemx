import axios from 'axios';

export type LocationDataResponce = {
  place_id: number;
  licence: string;
  osm_type: 'node';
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
    railway: string;
    road: string;
    neighbourhood: string;
    suburb: string;
    city: string;
    state: string;
    ISO3166_2_lvl4: string;
    postcode: string;
    country: string;
    country_code: string;
  };
  extratags: null | string;
  namedetails: {
    ref: string;
    name: string;
    'name:en': string;
  };
  boundingbox: [string, string, string, string];
};

export const fetchLocationData = async (
  latitude: number,
  longitude: number,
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
          format: 'json',
        },
        headers: {
          'User-Agent': 'YourAppName/1.0 (your-email@example.com)',
        },
      },
    );
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch location data');
  }
};
