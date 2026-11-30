import { afterEach, describe, expect, it, vi } from 'vitest'
import { isPhotoFile, looksLikeHeic, toBrowserImage } from './heic'

vi.mock('heic-to', () => ({
  heicTo: vi.fn(() => Promise.resolve(new Blob(['jpeg'], { type: 'image/jpeg' }))),
}))

afterEach(() => {
  vi.unstubAllGlobals()
})

const heic = new File(['x'], 'IMG_0001.HEIC', { type: '' })

describe('HEIC photos', () => {
  it('recognizes HEIC by type or extension, even with no type', () => {
    expect(looksLikeHeic(heic)).toBe(true)
    expect(looksLikeHeic(new File(['x'], 'a', { type: 'image/heif' }))).toBe(true)
    expect(looksLikeHeic(new File(['x'], 'a.jpg', { type: 'image/jpeg' }))).toBe(false)
    expect(isPhotoFile(heic)).toBe(true)
    expect(isPhotoFile(new File(['x'], 'notes.txt', { type: 'text/plain' }))).toBe(false)
  })

  it('converts HEIC to JPEG when the browser cannot read it', async () => {
    vi.stubGlobal('createImageBitmap', () => Promise.reject(new Error('unsupported')))
    const converted = await toBrowserImage(heic)
    expect(converted.name).toBe('IMG_0001.jpg')
    expect(converted.type).toBe('image/jpeg')
  })

  it('keeps HEIC as is where the browser reads it (Safari)', async () => {
    vi.stubGlobal('createImageBitmap', () => Promise.resolve({ close: () => undefined }))
    expect(await toBrowserImage(heic)).toBe(heic)
  })

  it('leaves other photos alone', async () => {
    const jpeg = new File(['x'], 'fridge.jpg', { type: 'image/jpeg' })
    expect(await toBrowserImage(jpeg)).toBe(jpeg)
  })
})
