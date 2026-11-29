import { CarItem, IaReportEntry } from '../types/car';

/**
 * Comprime a foto para máx. 800px JPEG (qualidade 0.82) via HTML5 Canvas.
 * Remove 100% dos metadados EXIF ocultos (GPS, dados de câmera do celular).
 * Reduz a imagem para ~50-80KB, evitando estouro de cota do localStorage.
 */
export function compressAndStripExifBase64(dataUrl: string, maxDim = 800): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve('');
      return;
    }
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl.split(',')[1] || dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const cleanDataUrl = canvas.toDataURL('image/jpeg', 0.82);
      resolve(cleanDataUrl.split(',')[1] || cleanDataUrl);
    };
    img.onerror = () => resolve(dataUrl.split(',')[1] || dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Analisa e extrai estruturadamente os campos de um CarItem a partir de um IaReportEntry.
 */
export function parseNewCarFromReport(
  report: IaReportEntry,
  nextId: number,
  updatedStoryText?: string
): CarItem {
  const text = (updatedStoryText || report.cleanMarkdown || '').trim();

  // 1. Tenta extrair a linha do veículo identificado
  const veicMatch = text.match(/\*\*Ve[íi]culo Identificado:\*\*\s*([^\n]+)/i);
  const rawIdentificado = veicMatch
    ? veicMatch[1].trim()
    : (report.detectedVehicleName || '').replace(/^#\d+\s*[.-]?\s*/, '').trim();

  // 2. Extrai ano (4 dígitos entre 1900 e 2099)
  let ano = '—';
  const yearMatch = text.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    ano = yearMatch[1];
  }

  // 3. Extrai categoria
  let categoria = 'Esportivo';
  const lower = text.toLowerCase();
  if (lower.includes('clássico') || lower.includes('classico')) categoria = 'Clássico';
  else if (lower.includes('nacional')) categoria = 'Nacional';
  else if (lower.includes('muscle')) categoria = 'Muscle Car';
  else if (
    lower.includes('utilitário') ||
    lower.includes('utilitario') ||
    lower.includes('picape') ||
    lower.includes('pickup') ||
    lower.includes('suv') ||
    lower.includes('caminhonete')
  ) {
    categoria = 'Utilitário';
  } else if (
    lower.includes('viatura') ||
    lower.includes('serviço') ||
    lower.includes('servico') ||
    lower.includes('polícia') ||
    lower.includes('policia') ||
    lower.includes('bombeiro') ||
    lower.includes('ambulância') ||
    lower.includes('táxi') ||
    lower.includes('taxi')
  ) {
    categoria = 'Viatura / Serviço';
  } else if (
    lower.includes('esportivo') ||
    lower.includes('superesportivo') ||
    lower.includes('corrida')
  ) {
    categoria = 'Esportivo';
  }

  // 4. Extrai fabricante da miniatura SOMENTE se citado explicitamente no texto
  let fabricante = '—';
  const knownFab = [
    'Hot Wheels',
    'Matchbox',
    'Maisto',
    'Bburago',
    'Welly',
    'Jada',
    'Kinsmart',
    'Greenlight',
    'Majorette',
    'Tomica',
    'Sunnyside',
    'RMZ City',
    'Kyosho',
    'AutoArt',
    'Minichamps',
    'Schuco',
    'Siku'
  ];
  for (const fab of knownFab) {
    if (lower.includes(fab.toLowerCase())) {
      fabricante = fab;
      break;
    }
  }

  // Extrai escala apenas se mencionada expressamente (ex: 1:64, 1:43, 1:36, 1:24, 1:18)
  const escalaMatch = text.match(/\b1:(18|24|32|36|43|64|72|87)\b/);
  const escala = escalaMatch ? `1:${escalaMatch[1]}` : undefined;

  // Define ícone coerente com a categoria
  let icon = '🏎️';
  if (categoria === 'Utilitário') icon = '🛻';
  else if (categoria === 'Viatura / Serviço') icon = lower.includes('táxi') || lower.includes('taxi') ? '🚕' : '🚓';
  else if (categoria === 'Clássico' || categoria === 'Nacional') icon = '🚗';

  // 5. Separa Marca e Modelo a partir do texto identificado
  let cleanName = rawIdentificado
    .replace(/\b(19\d{2}|20\d{2})\b/g, '')
    .replace(/cl[aá]ssico|nacional|esportivo|muscle\s*car|utilit[aá]rio|viatura\s*\/?\s*servi[çc]o/gi, '')
    .replace(/[\(\),;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let marca = '';
  let modelo = '';
  const parts = cleanName.split(' ').filter(Boolean);
  if (parts.length > 1) {
    marca = parts[0];
    modelo = parts.slice(1).join(' ');
  } else if (parts.length === 1) {
    marca = parts[0];
    modelo = 'Modelo Especial';
  } else {
    marca = 'Nova Aquisição';
    modelo = report.detectedVehicleName || 'Miniatura Catalogada';
  }

  // Garante que a foto tenha o prefixo data:image/jpeg;base64, se presente
  let foto = report.imageBase64 || '';
  if (foto && !foto.startsWith('data:') && !foto.startsWith('http') && !foto.startsWith('img/')) {
    foto = `data:image/jpeg;base64,${foto}`;
  }

  // Extrai preço de compra se informado explicitamente no texto (ex: Preço: R$ 19,90)
  const precoMatch = text.match(/(?:pre[çc]o|valor)(?:\s*(?:de\s*compra)?\s*[:=]\s*)([R$\d,.\s]+)/i);
  const precoCompra = precoMatch ? precoMatch[1].trim() : undefined;

  // Extrai local de compra se informado explicitamente no texto (ex: Local: Havan - SP)
  const localMatch = text.match(/(?:local|loja|estabelecimento|adquirido\s*em|comprado\s*em)(?:\s*[:=]\s*)([^\n\r,;]+)/i);
  const localCompra = localMatch ? localMatch[1].trim() : undefined;

  return {
    id: nextId,
    marca,
    modelo,
    ano,
    categoria,
    fabricante,
    escala,
    icon,
    foto,
    precoCompra,
    localCompra,
    historia: text
  };
}
