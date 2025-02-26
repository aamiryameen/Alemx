import client from 'lib/utils/client';

export const fetchLocationData = async (
  latitude: number,
  longitude: number
) => {
  try {
    const response = await client.get(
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
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch location data');
  }
};
