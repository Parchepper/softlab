// Projects store little-endian Float32 masks. Keep the bytes in typed arrays
// instead of expanding millions of elements into a temporary JS array.
const littleEndian = new Uint8Array(Uint32Array.of(1).buffer)[0] === 1;

export function packBytes(bytes) {
  if (bytes.toBase64) return bytes.toBase64();
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}

export function unpackBytes(data) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
  const raw = atob(data), bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

export function packMask(values, n) {
  if (littleEndian && values instanceof Float32Array && values.length === n)
    return packBytes(new Uint8Array(values.buffer, values.byteOffset, values.byteLength));
  const bytes = new Uint8Array(4 * n), view = new DataView(bytes.buffer);
  for (let i = 0; i < n; i++) view.setFloat32(4 * i, values[i], true);
  return packBytes(bytes);
}

export function unpackMask(data, n) {
  const bytes = unpackBytes(data);
  if (bytes.length !== n * 4) throw Error('The saved vertex count does not match this model.');
  const values = new Float32Array(bytes.buffer, bytes.byteOffset, n);
  const view = !littleEndian && new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let i = 0; i < n; i++) {
    if (view) values[i] = view.getFloat32(4 * i, true);
    if (!(values[i] >= 0 && values[i] <= 1)) throw Error('Invalid weight in setup.');
  }
  return values;
}
