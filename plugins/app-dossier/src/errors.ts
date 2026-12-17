/** The dossier folder doesn't exist or can't be read. */
export class DossierReadError extends Error {
  override name = 'DossierReadError';
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
