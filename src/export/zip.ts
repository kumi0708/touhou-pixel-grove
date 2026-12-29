import { concat, crc32, utf8, type Bytes } from './bytes.ts';

/** 無圧縮ZIP。日時は固定値にして、同じ内容なら必ず同じバイト列にする。 */
export function createZip(files: readonly { name: string; data: Uint8Array }[]): Bytes {
  const DATE = (2026 - 1980) << 9 | (12 << 5) | 29;
  const local: Uint8Array[] = [], central: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = utf8(file.name);
    const crc = crc32(file.data);
    const common = new DataView(new ArrayBuffer(26));
    common.setUint16(0, 20, true); common.setUint16(2, 0x0800, true); common.setUint16(4, 0, true);
    common.setUint16(6, 0, true); common.setUint16(8, DATE, true);
    common.setUint32(10, crc, true); common.setUint32(14, file.data.length, true); common.setUint32(18, file.data.length, true);
    common.setUint16(22, name.length, true); common.setUint16(24, 0, true);
    const shared = new Uint8Array(common.buffer);
    local.push(new Uint8Array([0x50, 0x4b, 3, 4]), shared, name, file.data);
    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    central.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), shared, new Uint8Array(tail.buffer), name);
    offset += 30 + name.length + file.data.length;
  }
  const directory = concat(central);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, directory.length, true); end.setUint32(16, offset, true);
  return concat([...local, directory, new Uint8Array(end.buffer)]);
}
