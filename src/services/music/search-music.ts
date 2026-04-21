import axios from 'axios';

interface JamendoApiResponse {
  headers: {
    status: string;
    code: number;
    error_message: string;
    warnings: string;
    results_count: number;
    next: string;
  };
  results: JamendoTrack[];
}

export interface JamendoTrack {
  id: string;
  name: string;
  duration: number;
  artist_id: string;
  artist_name: string;
  artist_idstr: string;
  album_name: string;
  album_id: string;
  license_ccurl: string;
  position: number;
  releasedate: string;
  album_image: string;
  audio: string;
  audiodownload: string;
  prourl: string;
  shorturl: string;
  shareurl: string;
  waveform: string;
  image: string;
  audiodownload_allowed: boolean;
}

export interface PaginatedResponse {
  data: JamendoApiResponse;
  nextPage: string | null;
}

export async function fetchMusicData(
  value: string,
  limit: number = 10,
  offset: number = 0
): Promise<PaginatedResponse> {
  const res = await axios.get(
    `https://api.jamendo.com/v3.0/tracks/?client_id=20b4ce4b&format=json&limit=${limit}&offset=${offset}&search=${value}`,
    {
      headers: {
        'User-Agent': 'YourAppName/1.0 (your@email.com)',
        Accept: 'application/json'
      }
    }
  );

  const data = res.data as JamendoApiResponse;
  return {
    data,
    nextPage: data.headers.next || null
  };
}
