/**
 * Utilitário de Geolocalização e Geocodificação Reversa para o Acervo.
 * Obtém as coordenadas GPS do dispositivo e consulta o OpenStreetMap Nominatim
 * para identificar automaticamente o estabelecimento comercial, loja, bairro e cidade.
 */

export interface GeolocationResult {
  success: boolean;
  formatted: string;
  establishment?: string;
  city?: string;
  state?: string;
  lat?: number;
  lon?: number;
  error?: string;
}

export async function fetchCurrentLocationName(): Promise<GeolocationResult> {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    return {
      success: false,
      formatted: '',
      error: 'Geolocalização não é suportada neste navegador ou dispositivo.'
    };
  }

  // 1. Obter coordenadas GPS via API nativa do navegador / Capacitor WebView
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      (err) => reject(err),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }).catch((err: GeolocationPositionError) => {
    let msg = 'Erro ao obter localização GPS.';
    if (err.code === 1) {
      msg = 'Permissão de localização negada pelo usuário.';
    } else if (err.code === 2) {
      msg = 'Sinal de GPS indisponível no momento.';
    } else if (err.code === 3) {
      msg = 'Tempo limite esgotado ao buscar GPS.';
    }
    return new Error(msg);
  });

  if (position instanceof Error) {
    return {
      success: false,
      formatted: '',
      error: position.message
    };
  }

  const { latitude, longitude } = position.coords;

  // 2. Consulta à API Nominatim do OpenStreetMap com headers em português
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const addr = data.address || {};

    // Prioriza o nome do ponto de interesse / estabelecimento comercial
    const establishment =
      addr.shop ||
      addr.amenity ||
      addr.leisure ||
      addr.tourism ||
      addr.building ||
      addr.office ||
      data.name ||
      '';

    const city =
      addr.city ||
      addr.town ||
      addr.municipality ||
      addr.village ||
      addr.city_district ||
      '';

    const state = addr.state_code || addr.state || '';
    const road = addr.road || '';
    const houseNumber = addr.house_number ? `, ${addr.house_number}` : '';

    let formatted = '';

    if (establishment && establishment !== road) {
      // Ex: "Havan - Ribeirão Preto / SP" ou "Ri Happy - São Paulo / SP"
      formatted = establishment;
      if (city) formatted += ` - ${city}`;
      if (state) formatted += ` / ${state}`;
    } else if (road) {
      // Ex: "Av. Paulista, 1000 - São Paulo / SP"
      formatted = `${road}${houseNumber}`;
      if (city) formatted += ` - ${city}`;
      if (state) formatted += ` / ${state}`;
    } else if (city) {
      formatted = state ? `${city} / ${state}` : city;
    } else {
      formatted = `GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    }

    return {
      success: true,
      formatted: formatted.trim(),
      establishment,
      city,
      state,
      lat: latitude,
      lon: longitude
    };
  } catch (netErr) {
    // Se a consulta reversa falhar (offline ou sem resposta), retorna as coordenadas com segurança
    const fallbackCoord = `GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    return {
      success: true,
      formatted: fallbackCoord,
      lat: latitude,
      lon: longitude,
      error: 'Não foi possível obter o nome do estabelecimento pela rede, coordenadas salvas.'
    };
  }
}
