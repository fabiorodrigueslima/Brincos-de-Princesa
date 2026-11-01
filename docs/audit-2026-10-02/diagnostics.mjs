// Diagnósticos de auditoria: dados sintéticos, sem rede nem banco.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
process.env.NODE_ENV = 'test';
const { createCustomerAuthService } = await import('../../backend/src/services/customerAuthService.js');
const { createOrderService } = await import('../../backend/src/services/orderService.js');
const results = [];
const record = (id, evidence) => { results.push({ id, evidence }); console.log(id, evidence); };
let claimed, sessionCustomer;
const customer = { id: 123, nome: 'Cliente existente', email: 'synthetic@example.invalid', telefone: '11999999999', password_hash: null, ativo: true };
const auth = createCustomerAuthService({
  findByEmail: async () => customer,
  updateGuestAccount: async (id, value) => { claimed = id; return { ...customer, nome: value.name }; },
  createSession: async (id) => { sessionCustomer = id; },
});
const registration = await auth.register({ email: customer.email, name: 'Outra pessoa', phone: '11999999999', password: 'Synthetic password 123!' });
assert.equal(claimed, 123);
assert.equal(sessionCustomer, 123);
assert.equal(registration.user.id, 123);
record('GUEST_ACCOUNT_CLAIM', 'Conta sem senha foi assumida e autenticada sem prova de controle do e-mail.');
let storedCsrf;
const csrfAuth = createCustomerAuthService({ rotateCsrf: async (_id, value) => { storedCsrf = value; } });
const first = await csrfAuth.refreshCsrf({ id: 1 });
const second = await csrfAuth.refreshCsrf({ id: 1 });
assert.notEqual(csrfAuth.hash(first), storedCsrf);
assert.equal(csrfAuth.hash(second), storedCsrf);
record('CSRF_ROTATION', 'A segunda consulta de sessão invalida o token entregue à primeira aba/contexto.');
let repositoryCalls = 0;
const orders = createOrderService({ checkout: { quote: async () => { throw Object.assign(new Error('Cart changed'), { code: 'CART_CHANGED' }); } }, repository: { create: async () => { repositoryCalls++; return { replayed: true }; } } });
await assert.rejects(() => orders.create({}, 'synthetic-key-123456'), { code: 'CART_CHANGED' });
assert.equal(repositoryCalls, 0);
record('IDEMPOTENCY_BEFORE_QUOTE', 'Falha de cotação impede consultar a resposta idempotente já persistida.');
await writeFile(new URL('./diagnostics.json', import.meta.url), JSON.stringify(results, null, 2));
