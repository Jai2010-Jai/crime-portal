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
 * Roster portraits for cross-browser sync.
 * Prefer Firebase Storage https URLs; if Storage rules aren't published yet,
 * fall back to a small JPEG data URL that still syncs via investigation/roster__*.
 */
export async function uploadTeamPhoto(
  teamSlug: string,
  memberIndex: number,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<MediaAsset> {
  onProgress?.(6)
  const safeSlug = teamSlug.replace(/[^a-zA-Z0-9._-]/g, '_') || 'team'
  const slot = `member-${memberIndex}`

  const attempts: Array<{ edge: number; quality: number }> = [
    { edge: 640, quality: 0.74 },
    { edge: 420, quality: 0.68 },
    { edge: 280, quality: 0.6 },
  ]

  // Try Storage with compressed JPEG (best — portable https URL).
  if (canUseStorage()) {
    for (let i = 0; i < attempts.length; i++) {
      const { edge, quality } = attempts[i]!
      onProgress?.(8 + i * 10)
      try {
        const compressed = await compressImageToDataUrl(file, edge, quality)
        const blob = await (await fetch(compressed.url)).blob()
        const jpeg = new File([blob], compressed.fileName, {
          type: 'image/jpeg',
        })
        await ensureStorageAuth()
        const media = await uploadEvidenceFile(
          `roster/${safeSlug}`,
          slot,
          jpeg,
          (pct) => onProgress?.(40 + Math.round(pct * 0.5)),
        )
        if (/^https?:\/\//i.test(media.url)) {
          onProgress?.(100)
          return media
        }
      } catch (err) {
        console.warn(
          `[MFB] Roster Storage attempt ${i + 1}/${attempts.length} failed`,
          err,
        )
      }
    }
  }

  // Storage blocked / unavailable — compressed data URL still syncs through
  // investigation/roster__{slug} (open Firestore path).
  onProgress?.(70)
  const data = await compressImageToDataUrl(file, 360, 0.62)
  onProgress?.(100)
  return data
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

function blobToJpegDataUrl(blob: Blob, maxEdge = 640, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const obj = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      try {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas unavailable'))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      } catch (err) {
        reject(err)
      } finally {
        URL.revokeObjectURL(obj)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(obj)
      reject(new Error('Image failed to decode'))
    }
    img.src = obj
  })
}

/** Public image CDN that rewrites hotlink-blocked URLs into a fetchable https link. */
export function proxyImageUrl(rawUrl: string): string {
  const cleaned = rawUrl.trim().replace(/^https?:\/\//i, '')
  return `https://wsrv.nl/?url=${encodeURIComponent(cleaned)}&w=720&output=jpg&q=75`
}

/**
 * Turn a pasted image link into something every browser can show.
 * 1) Fetch → embed as data URL (best sync)
 * 2) Else use wsrv.nl proxy https URL (still loads in <img>)
 * 3) Else keep the original https URL
 */
export async function resolveRosterPhotoLink(
  rawUrl: string,
  onProgress?: (pct: number) => void,
): Promise<MediaAsset> {
  let url = rawUrl.trim().replace(/^['"]|['"]$/g, '')
  if (!url) throw new Error('Paste an image URL first.')
  if (url.startsWith('//')) url = `https:${url}`
  if (!/^https?:\/\//i.test(url)) {
    throw new Error('Photo link must start with https://')
  }

  onProgress?.(10)
  const tryFetch = async (href: string): Promise<string | null> => {
    try {
      const res = await fetch(href, { mode: 'cors' })
      if (!res.ok) return null
      const blob = await res.blob()
      if (!blob.type.startsWith('image/') && blob.size < 32) return null
      return await blobToJpegDataUrl(blob)
    } catch {
      return null
    }
  }

  // Direct fetch (works when the host allows CORS)
  onProgress?.(25)
  const direct = await tryFetch(url)
  if (direct) {
    onProgress?.(100)
    return {
      url: direct,
      fileName: url.split('/').pop() || 'roster-photo.jpg',
      uploadedAt: new Date().toISOString(),
      contentType: 'image/jpeg',
      source: 'data',
    }
  }

  // Image proxy — almost always loadable in <img> and often CORS-friendly
  onProgress?.(55)
  const proxied = proxyImageUrl(url)
  const viaProxy = await tryFetch(proxied)
  if (viaProxy) {
    onProgress?.(100)
    return {
      url: viaProxy,
      fileName: url.split('/').pop() || 'roster-photo.jpg',
      uploadedAt: new Date().toISOString(),
      contentType: 'image/jpeg',
      source: 'data',
    }
  }

  // Last resort: store the proxy https URL so every login can load it in <img>
  onProgress?.(100)
  return {
    url: proxied,
    fileName: url.split('/').pop() || 'roster-photo.jpg',
    uploadedAt: new Date().toISOString(),
    contentType: 'image/jpeg',
    source: 'url',
  }
}
