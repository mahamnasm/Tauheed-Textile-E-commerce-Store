/**
 * Verifies file contents against expected magic-byte signatures so
 * spoofed Content-Type headers or renamed extensions are rejected.
 */
export function hasValidMagicBytes(buffer: Buffer, ext: string): boolean {
  if (!buffer || buffer.length < 12) return false;
  const cleanExt = ext.toLowerCase().replace(/^\./, "");

  if (cleanExt === "jpg" || cleanExt === "jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (cleanExt === "png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (cleanExt === "webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }

  if (cleanExt === "pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }

  if (cleanExt === "avif" || cleanExt === "mp4" || cleanExt === "heic" || cleanExt === "heif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }

  return false;
}
