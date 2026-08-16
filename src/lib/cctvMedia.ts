import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage'
import { getFirebaseStorage, isFirebaseConfigured, useDemoAuth } from './firebase'

export interface CctvMediaAsset {
  url: string
  fileName: string
  uploadedAt: string
  contentType?: string
  source: 'upload' | 'url'
}

function canUseStorage(): boolean {
  return isFirebaseConfigured() && !useDemoAuth
}

/** Upload a CCTV/video file to Firebase Storage and return a public download URL. */
export async function uploadCctvFile(
  slotId: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<CctvMediaAsset> {
  if (!canUseStorage()) {
    throw new Error(
      'Firebase Storage is not available. Paste a hosted media URL instead.',
    )
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `cctv/${slotId}/${Date.now()}-${safeName}`
  const storageRef = ref(getFirebaseStorage(), path)
  const task = uploadBytesResumable(storageRef, file, {
    contentType: file.type || 'video/mp4',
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
    contentType: file.type || 'video/mp4',
    source: 'upload',
  }
}

export function mediaFromUrl(url: string, fileName?: string): CctvMediaAsset {
  return {
    url: url.trim(),
    fileName: fileName?.trim() || url.split('/').pop() || 'remote-media',
    uploadedAt: new Date().toISOString(),
    source: 'url',
  }
}
