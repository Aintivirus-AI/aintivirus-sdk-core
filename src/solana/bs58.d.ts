declare module "bs58" {
  export function decode(s: string): Uint8Array;
  export function encode(b: Uint8Array | number[]): string;
}
