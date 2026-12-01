// Each contract must load, and must still offer what its consumers call.
// The XSD checks use xmllint (libxml2), present on macOS and in most CI images.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSchema } from 'graphql';
import protobuf from 'protobufjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test('storefront.graphql builds and keeps the operations storefront-web uses', () => {
  const schema = buildSchema(readFileSync(`${root}graphql/storefront.graphql`, 'utf8'));
  const query = schema.getQueryType().getFields();
  const mutation = schema.getMutationType().getFields();
  for (const f of ['product', 'products', 'order', 'myOrders']) assert.ok(query[f], `Query.${f}`);
  for (const f of ['placeOrder', 'cancelOrder']) assert.ok(mutation[f], `Mutation.${f}`);
  assert.equal(String(query.product.type), 'Product', 'product is nullable: an unknown SKU is null');
});

test('catalog.proto loads and CatalogService keeps its three methods', async () => {
  const pkg = await protobuf.load(`${root}proto/larkspan/catalog/v1/catalog.proto`);
  const svc = pkg.lookupService('larkspan.catalog.v1.CatalogService');
  assert.deepEqual(Object.keys(svc.methods).sort(), ['GetProduct', 'GetStock', 'ListProducts']);
  assert.equal(svc.methods.GetProduct.responseType, 'Product');
});

const xmllint = (file) =>
  execFileSync('xmllint', ['--noout', '--schema', `${root}xsd/order-v1.xsd`, file], {
    stdio: 'pipe',
  });

test('order-v1.xsd accepts a well-formed partner order', () => {
  xmllint(`${root}test/samples/submit-order.xml`);
});

test('order-v1.xsd refuses a customer number without the C- prefix', () => {
  assert.throws(() => xmllint(`${root}test/samples/submit-order-bad-customer.xml`), (err) =>
    /CustomerNo/.test(String(err.stderr)),
  );
});
