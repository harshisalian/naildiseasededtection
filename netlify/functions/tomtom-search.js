const fetch = global.fetch;

const TOMTOM_API_KEY = process.env.TOMTOM_API_KEY || process.env.tomtom_api_key;

const formatDistance = (meters) => {
  if (typeof meters !== 'number' || Number.isNaN(meters)) return null;
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

const formatPhone = (phone, dataSources = []) => {
  if (phone) return phone;
  const additional = dataSources.find((src) => src.sourceName === 'PhoneNumber');
  return additional?.value || null;
};

const buildMapUrl = (name, lat, lon) => {
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name || 'Doctor Clinic')}%20@${lat},${lon}`;
};

const extractCategories = (poi) => {
  if (!poi) return [];
  if (Array.isArray(poi.categories) && poi.categories.length > 0) {
    return poi.categories.slice(0, 3);
  }
  if (Array.isArray(poi.classifications)) {
    return poi.classifications
      .map((classification) => classification.code || classification.names?.[0]?.name)
      .filter(Boolean)
      .slice(0, 3);
  }
  return [];
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: 'OK',
    };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: 'Method not allowed. Use GET.' }),
    };
  }

  if (!TOMTOM_API_KEY) {
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: 'TomTom API key not configured.' }),
    };
  }

  try {
    const params = event.queryStringParameters || {};
    const lat = parseFloat(params.lat);
    const lon = parseFloat(params.lon);
    const query = params.query ? decodeURIComponent(params.query) : 'doctor';
    const radius = Math.min(parseInt(params.radius, 10) || 6000, 20000); // cap radius at 20km
    const limit = Math.min(parseInt(params.limit, 10) || 10, 20);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Latitude and longitude are required.' }),
      };
    }

    const url = new URL(`https://api.tomtom.com/search/2/categorySearch/${encodeURIComponent(query)}.json`);
    url.searchParams.set('lat', lat.toString());
    url.searchParams.set('lon', lon.toString());
    url.searchParams.set('radius', radius.toString());
    url.searchParams.set('limit', limit.toString());
    url.searchParams.set('key', TOMTOM_API_KEY);
    url.searchParams.set('language', 'en-GB');
    url.searchParams.set('extendedPostalCodesFor', 'POI');

    const response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      return {
        statusCode: response.status,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          error: errorBody.errorText || 'TomTom search failed.',
        }),
      };
    }

    const data = await response.json();

    const results = (data.results || []).map((result) => {
      const poi = result.poi || {};
      const address = result.address || {};
      const position = result.position || {};
      const openingHours = poi.openingHours || {};

      return {
        name: poi.name || 'Medical Provider',
        address: address.freeformAddress || address.municipalitySubdivision || 'Address unavailable',
        phone: formatPhone(poi.phone, result.dataSources?.poiDetails),
        distance: formatDistance(result.dist),
        rating: poi.rating || poi.score || 'N/A',
        url: buildMapUrl(poi.name, position.lat, position.lon),
        latitude: position.lat,
        longitude: position.lon,
        categories: extractCategories(poi),
        isOpen: openingHours.isOpen ?? openingHours.openNow ?? null,
      };
    });

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        results,
        summary: {
          query,
          totalResults: results.length,
        },
      }),
    };
  } catch (error) {
    console.error('TomTom function error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: error.message || 'Unexpected server error.' }),
    };
  }
};
