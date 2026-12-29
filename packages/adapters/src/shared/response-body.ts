// Shared response serialization helpers used by both host adapters.

export interface SerializedResponseBody {
  readonly value: string | Uint8Array | null;
  /** True when the body was JSON-serialised and needs a JSON content type. */
  readonly json: boolean;
}

export function isNullBodyStatus(status: number): boolean {
  return status === 204 || status === 205 || status === 304;
}

export function serializeResponseBody(body: unknown): SerializedResponseBody {
  if (body === undefined || body === null) {
    return { value: null, json: false };
  }
  if (typeof body === 'string') {
    return { value: body, json: false };
  }
  if (body instanceof Uint8Array) {
    return { value: body, json: false };
  }
  if (body instanceof ArrayBuffer) {
    return { value: new Uint8Array(body), json: false };
  }
  if (ArrayBuffer.isView(body)) {
    const view = body as ArrayBufferView;
    return {
      value: new Uint8Array(view.buffer, view.byteOffset, view.byteLength),
      json: false,
    };
  }

  const serialized = JSON.stringify(body);
  if (serialized === undefined) {
    return { value: null, json: false };
  }
  return { value: serialized, json: true };
}

export function hasHeader(headers: Readonly<Record<string, string>>, name: string): boolean {
  const target = name.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === target);
}

export function normalizeStatus(status: unknown): number {
  if (typeof status === 'number' && Number.isFinite(status) && status >= 100 && status <= 599) {
    return Math.trunc(status);
  }
  return 200;
}
