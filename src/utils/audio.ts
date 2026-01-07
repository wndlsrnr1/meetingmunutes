export function float32ToInt16(values: Float32Array): Int16Array {
  const output: Int16Array = new Int16Array(values.length);
  const limit: number = 32767;

  for (let i = 0; i < values.length; i += 1) {
    const source: number = values[i] ?? 0;
    const scaled: number = source * limit;
    const clamped: number = Math.max(-limit - 1, Math.min(limit, scaled));
    output[i] = clamped;
  }

  return output;
}

