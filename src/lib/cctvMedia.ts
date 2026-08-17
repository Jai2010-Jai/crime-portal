import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage'
import { signInAnonymously } from 'firebase/auth'
import {
  getFirebaseAuth,
  getFirebaseStorage,
  isFirebaseConfigured,
} from './firebase'

export interface MediaAsset {
  url: string
  fileName: string
  uploadedAt: string
  contentType?: string
  source: 'upload' | 'url' | 'data'
}

/** @deprecated alias — prefer MediaAsset */
export type CctvMediaAsset = MediaAsset

function canUseStorage(): boolean {
  // Admin photo/media uploads should work whenever Firebase Storage is configured,
  // including demo-auth event mode (login is local; Storage is still live).
  return isFirebaseConfigured()
}

/** Try anonymous Firebase Auth so Storage rules that require auth can succeed. */
async function ensureStorageAuth(): Promise<void> {
  if (!isFirebaseConfigured()) return
  try {
    const auth = getFirebaseAuth()
    if (!auth.currentUser) {
      await signInAnonymously(auth)
    }
  } catch {
    // Anonymous auth may be disabled — Storage may still allow public writes.
  }
}

/**
 * Compress an image file to a JPEG data URL so roster photos work even when
 * Firebase Storage rejects unauthenticated uploads.
 */
export async function compressImageToDataUrl(
  file: File,
  maxEdge = 480,
  quality = 0.72,
): Promise<MediaAsset> {
  if (
    !file.type.startsWith('image/') &&
    !/\.(jpe?g|png|gif|webp)$/i.test(file.name)
  ) {
    throw new Error('Choose an image file (JPG / PNG / WebP).')
  }

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new Error('Could not process image in this browser.')
  }
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  return {
    url: dataUrl,
    fileName: file.name.replace(/\.[^.]+$/, '') + '.jpg',
    uploadedAt: new Date().toISOString(),
    contentType: 'image/jpeg',
    source: 'data',
  }
}

export async function uploadEvidenceFile(
  folder: string,
  slotId: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<MediaAsset> {
  if (!canUseStorage()) {
    throw new Error(
      'Firebase Storage is not available. Paste a hosted media URL instead.',
    )
  }

  await ensureStorageAuth()

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${folder}/${slotId}/${Date.now()}-${safeName}`
  const storageRef = ref(getFirebaseStorage(), path)
  const task = uploadBytesResumable(storageRef, file, {
    contentType: file.type || 'application/octet-stream',
  })

  await new Promise<void>((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (!onProgress || !snap.totalBytes) return
        onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100))
      },
      reject,
      () => resolve(),
    )
  })

  const url = await getDownloadURL(task.snapshot.ref)
  return {
    url,
    fileName: file.name,
    uploadedAt: new Date().toISOString(),
    contentType: file.type || 'application/octet-stream',
    source: 'upload',
  }
}

/**
 * Roster portraits: ALWAYS upload a compressed JPEG to Firebase Storage so every
 * Chrome profile / device gets the same https URL. Local-only data URLs are why
 * one browser showed the new pic and another still had the old seed art.
 */
export async function uploadTeamPhoto(
  teamSlug: string,
  memberIndex: number,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<MediaAsset> {
  if (!canUseStorage()) {
    throw new Error(
      'Firebase Storage is not configured — photos cannot sync across browsers.',
    )
  }

  onProgress?.(6)
  const safeSlug = teamSlug.replace(/[^a-zA-Z0-9._-]/g, '_') || 'team'
  const slot = `member-${memberIndex}`

  // Compress first so large phone photos don't fail the Storage upload.
  const attempts: Array<{ edge: number; quality: number }> = [
    { edge: 720, quality: 0.78 },
    { edge: 480, quality: 0.7 },
    { edge: 320, quality: 0.62 },
  ]

  let lastErr: unknown
  for (let i = 0; i < attempts.length; i++) {
    const { edge, quality } = attempts[i]!
    onProgress?.(10 + i * 12)
    try {
      const compressed = await compressImageToDataUrl(file, edge, quality)
      const blob = await (await fetch(compressed.url)).blob()
      const jpeg = new File([blob], compressed.fileName, { type: 'image/jpeg' })
      await ensureStorageAuth()
      const media = await uploadEvidenceFile(
        `roster/${safeSlug}`,
        slot,
        jpeg,
        (pct) => onProgress?.(40 + Math.round(pct * 0.55)),
      )
      if (!/^https?:\/\//i.test(media.url)) {
        throw new Error('Storage returned a non-https URL')
      }
      onProgress?.(100)
      return media
    } catch (err) {
      lastErr = err
      console.warn(
        `[MFB] Roster Storage upload attempt ${i + 1}/${attempts.length} failed`,
        err,
      )
    }
  }

  const detail =
    lastErr instanceof Error ? lastErr.message : 'Storage upload failed'
  throw new Error(
    `Photo did not upload to the cloud (${detail}). Check Storage rules / network, then try again — local-only photos will not show on other browsers.`,
  )
}

/** Upload a CCTV/video file to Firebase Storage and return a public download URL. */
export async function uploadCctvFile(
  slotId: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<MediaAsset> {
  return uploadEvidenceFile('cctv', slotId, file, onProgress)
}

export function mediaFromUrl(url: string, fileName?: string): MediaAsset {
  return {
    url: url.trim(),
    fileName: fileName?.trim() || url.split('/').pop() || 'remote-media',
    uploadedAt: new Date().toISOString(),
    source: 'url',
  }
}
