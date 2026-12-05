/**
 * LabelLens AI: Frontend API client & client-side file validation
 */

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_FILES = 5;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const API_BASE = (import.meta?.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function validateImageFiles(files) {
  const valid = [];
  const errors = [];

  if (!files || files.length === 0) {
    errors.push('Pilih minimal satu foto label produk.');
    return { valid, errors };
  }

  for (const file of files) {
    const extOk = /\.(jpe?g|png|webp)$/i.test(file.name || '');
    const mimeOk = !file.type || ALLOWED_MIME_TYPES.includes(file.type.toLowerCase());
    if (!mimeOk && !extOk) {
      errors.push(`"${file.name}" bukan format gambar yang didukung (JPG, JPEG, PNG, WebP).`);
      continue;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(`"${file.name}" melebihi batas maksimum ${MAX_FILE_SIZE_MB} MB.`);
      continue;
    }
    valid.push(file);
  }

  if (valid.length > MAX_FILES) {
    errors.push(`Maksimal ${MAX_FILES} foto per sesi analisis. Foto selebihnya diabaikan.`);
    return { valid: valid.slice(0, MAX_FILES), errors };
  }

  return { valid, errors };
}

export async function checkBackendHealth(signal) {
  const res = await fetch(`${API_BASE}/api/health`, { signal });
  if (!res.ok) {
    throw new Error('Backend tidak merespons.');
  }
  return res.json();
}

export async function analyzeLabelImages(files, language = 'id', signal) {
  const formData = new FormData();
  for (const file of files) {
    formData.append('images', file, file.name);
  }
  formData.append('language', language);

  let response;
  try {
    response = await fetch(`${API_BASE}/api/analyze-label`, {
      method: 'POST',
      body: formData,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw { code: 'TIMEOUT', message: 'Proses analisis dibatalkan atau melebihi batas waktu.' };
    }
    throw {
      code: 'NETWORK_ERROR',
      message: 'Tidak dapat terhubung ke server backend. Pastikan layanan FastAPI sedang berjalan.',
    };
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    if (response.status === 413) {
      throw {
        code: 'FILE_TOO_LARGE',
        message: 'Ukuran total unggahan terlalu besar untuk server. Kurangi jumlah foto atau perkecil resolusi gambar lalu coba lagi.',
      };
    }
    throw {
      code: 'INVALID_AI_RESPONSE',
      message: 'Respons server tidak valid. Silakan coba lagi.',
    };
  }

  if (!response.ok || !payload.success) {
    throw {
      code: payload?.error?.code || 'AI_SERVICE_ERROR',
      message: payload?.error?.message || 'Gagal menganalisis label produk.',
    };
  }

  return payload.data;
}
