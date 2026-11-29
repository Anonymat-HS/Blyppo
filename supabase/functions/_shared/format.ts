/** Cheap signature check before handing an upload to a parser. */
export type UploadKind = "pdf" | "zip" | "text"

export function hasSignature(bytes: Uint8Array, kind: UploadKind): boolean {
  if (kind === "text") return true
  if (kind === "zip") return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  )
}
