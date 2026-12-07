import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
];

export function validateImageFile(
  file: File,
  allowSvg = false,
): string | null {
  const allowed = allowSvg
    ? ALLOWED_MIME_TYPES
    : ALLOWED_MIME_TYPES.filter((type) => type !== 'image/svg+xml');
  if (!allowed.includes(file.type)) {
    return allowSvg
      ? 'Please upload a JPG, PNG, WebP, or SVG image.'
      : 'Please upload a JPG, PNG, or WebP image.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Image file size must be 5 MB or less.';
  }
  return null;
}

export async function uploadImageToStorage(
  folder: 'services' | 'gallery' | 'branding' | 'support-attachments',
  file: File,
  subFolder?: string,
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uniqueName = `${Date.now()}-${safeName}`;
  const path = subFolder
    ? `${folder}/${subFolder}/${uniqueName}`
    : `${folder}/${uniqueName}`;
  const storageRef = ref(storage, path);

  try {
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
    });
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Image upload failed.';
    if (
      message.includes('storage/unauthorized') ||
      message.includes('storage/unknown') ||
      message.includes('not found')
    ) {
      throw new Error(
        'Firebase Storage upload failed. Ensure Firebase Storage is enabled and storage.rules are deployed in Firebase Console, or paste an image URL directly.',
      );
    }
    throw new Error(message);
  }
}
