/**
 * iPhone photos are often HEIC. Safari reads them; most other browsers do
 * not. Those get a JPEG copy, made in the browser by a converter that is
 * downloaded only the first time it is needed.
 */

export function looksLikeHeic(file: File): boolean {
  return /^image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
}

/** True for anything the app should try to treat as a photo. */
export function isPhotoFile(file: File): boolean {
  return file.type.startsWith('image/') || looksLikeHeic(file)
}

async function browserCanRead(file: File): Promise<boolean> {
  if (typeof createImageBitmap !== 'function') return false
  try {
    const bitmap = await createImageBitmap(file)
    bitmap.close()
    return true
  } catch {
    return false
  }
}

/** Returns the file itself if the browser can show it, or a JPEG copy of a HEIC photo. */
export async function toBrowserImage(file: File): Promise<File> {
  if (!looksLikeHeic(file) || (await browserCanRead(file))) return file
  try {
    const { heicTo } = await import('heic-to')
    const jpeg = await heicTo({ blob: file, type: 'image/jpeg', quality: 0.9 })
    return new File([jpeg], file.name.replace(/\.hei[cf]$/i, '.jpg'), { type: 'image/jpeg' })
  } catch {
    throw new Error(`Could not read "${file.name}". Try a JPEG or PNG photo.`)
  }
}
