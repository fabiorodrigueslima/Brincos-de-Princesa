// Reproduções isoladas: dados sintéticos, sem rede externa, sem alterar banco.
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
process.env.NODE_ENV = "test";
process.env.PAYMENT_PROVIDER = "mercado-pago";
process.env.MERCADO_PAGO_ACCESS_TOKEN = "synthetic-audit-token";
process.env.MERCADO_PAGO_WEBHOOK_SECRET = "synthetic-audit-secret";
process.env.PUBLIC_BACKEND_URL = "https://api.example.invalid";
process.env.PUBLIC_FRONTEND_URL = "https://shop.example.invalid";
process.env.STORAGE_PROVIDER = "disabled";
const { createMercadoPagoProvider } =
  await import("../../backend/src/providers/paymentProvider.js");
const { createCloudinaryStorageProvider } =
  await import("../../backend/src/providers/storageProvider.js");
const { createHttpEmailProvider } =
  await import("../../backend/src/providers/emailProvider.js");
const { createSuperFreteShippingProvider } =
  await import("../../backend/src/providers/shippingProvider.js");
const { app } = await import("../../backend/src/app.js");
const { default: request } = await import("supertest");
const config = {
  MERCADO_PAGO_API_URL: "https://example.invalid",
  MERCADO_PAGO_ACCESS_TOKEN: "synthetic",
  PUBLIC_BACKEND_URL: "https://api.example.invalid",
  PUBLIC_FRONTEND_URL: "https://shop.example.invalid",
  EXTERNAL_REQUEST_TIMEOUT_MS: 1000,
};
let preference;
const provider = createMercadoPagoProvider({
  config,
  fetchImpl: async (_url, options) => {
    preference = JSON.parse(options.body);
    return {
      ok: true,
      json: async () => ({
        id: "synthetic",
        init_point: "https://example.invalid",
      }),
    };
  },
});
await provider.createPayment({
  reference: "BP-AUDIT",
  amount: "115.00",
  shipping: "15.00",
  items: [{ quantidade: 1, preco_unitario: "100.00", nome_produto: "Teste" }],
  idempotencyKey: "synthetic-idempotency",
});
assert.equal(
  preference.items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0,
  ),
  100,
);
assert.equal(preference.shipments, undefined);
console.log(
  "DEFECT_CONFIRMED payment: total=115.00; preference items=100.00; shipping absent",
);
const dataId = "123",
  requestId = "audit-request",
  ts = String(Date.now());
const signature = createHmac("sha256", process.env.MERCADO_PAGO_WEBHOOK_SECRET)
  .update(`id:${dataId};request-id:${requestId};ts:${ts};`)
  .digest("hex");
const response = await request(app)
  .post("/api/v1/webhooks/payments/mercado-pago?data.id=123")
  .set("x-signature", `ts=${ts},v1=${signature}`)
  .set("x-request-id", requestId)
  .send({ id: "event", data: { id: dataId } });
assert.equal(response.status, 401);
assert.equal(response.body.error.code, "INVALID_WEBHOOK_SIGNATURE");
console.log(
  "DEFECT_CONFIRMED webhook: official x-signature header with valid synthetic HMAC receives HTTP 401",
);
let destroyFields;
const cloudConfig = {
  CLOUDINARY_CLOUD_NAME: "synthetic",
  CLOUDINARY_API_KEY: "synthetic",
  CLOUDINARY_API_SECRET: "synthetic-secret",
  CLOUDINARY_FOLDER: "audit",
  EXTERNAL_REQUEST_TIMEOUT_MS: 1000,
};
const cloud = createCloudinaryStorageProvider({
  config: cloudConfig,
  now: () => 123,
  fetchImpl: async (_url, options) => {
    destroyFields = Object.fromEntries(options.body);
    return { ok: true, json: async () => ({ result: "ok" }) };
  },
});
await cloud.delete("audit/image");
const expected = createHash("sha1")
  .update("invalidate=true&public_id=audit/image&timestamp=123synthetic-secret")
  .digest("hex");
assert.notEqual(destroyFields.signature, expected);
console.log(
  "DEFECT_CONFIRMED Cloudinary: invalidate=true is sent but omitted from signature",
);
assert.equal(typeof createHttpEmailProvider({ config: {} }).send, "undefined");
console.log(
  "DEFECT_CONFIRMED email: HTTP provider has no send() method required by job",
);
const shipping = createSuperFreteShippingProvider({
  SUPERFRETE_API_BASE_URL: "https://example.invalid",
  SUPERFRETE_TOKEN: "synthetic",
  SUPERFRETE_ORIGIN_CEP: "01001000",
  SUPERFRETE_SERVICES: "1,2",
});
await assert.rejects(
  () =>
    shipping.quote({
      postalCode: "01001000",
      state: "SP",
      items: [{ quantity: 1, weightGrams: 100, dimensionsCm: null }],
    }),
  (error) => error.code === "SHIPPING_PACKAGE_DATA_MISSING",
);
console.log(
  "DEFECT_CONFIRMED shipping: null dimensions returned by cart query reject quote before network",
);
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => [{ id: 1, error: "Unavailable" }],
  });
  const result = await shipping.quote({
    postalCode: "01001000",
    state: "SP",
    items: [
      {
        quantity: 1,
        weightGrams: 100,
        dimensionsCm: { width: 10, height: 2, length: 15 },
      },
    ],
  });
  assert.equal(result[0].price, "0.00");
  console.log(
    "DEFECT_CONFIRMED shipping: synthetic unavailable-service response becomes price=0.00",
  );
} finally {
  globalThis.fetch = originalFetch;
}
console.log(
  "6 diagnostic reproductions completed; these are defects, not production acceptance tests.",
);
