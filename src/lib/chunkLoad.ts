/**
 * A part of the app (a lazily loaded screen) could not be downloaded, usually
 * because the connection dropped or a new deploy replaced the old files.
 */
export class ChunkLoadError extends Error {
  override readonly name = 'ChunkLoadError'
}

export function isChunkLoadError(error: unknown): boolean {
  return error instanceof Error && error.name === 'ChunkLoadError'
}

/**
 * Wraps a dynamic import so a failed download is tried once more after a short
 * pause, and a second failure is reported as a `ChunkLoadError`.
 */
export function retryOnce<T>(load: () => Promise<T>, delayMs = 800): () => Promise<T> {
  return () =>
    load()
      .catch(
        () =>
          new Promise<T>((resolve, reject) => {
            setTimeout(() => {
              load().then(resolve, reject)
            }, delayMs)
          }),
      )
      .catch((error: unknown) => {
        throw new ChunkLoadError('Part of the app could not be downloaded.', { cause: error })
      })
}
