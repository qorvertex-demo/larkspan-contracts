> **Part of the [QorVertex live demo](https://qorvertex.com).** A small sample application that shows one part of Larkspan Outfitters, a fictional retailer whose repositories span two generations of technology, coupled through shared databases, message queues and API contracts. It is intentionally minimal and not production code.

# contracts

> **Larkspan Outfitters is a fictional company.** This repository is sample code
> written for the QorVertex demo; the business, its people and its data are invented.

The API contracts shared across teams. A service that serves or calls one of
these works from the file here, never from a copy.

| contract | style | served by | called by |
|---|---|---|---|
| `proto/larkspan/catalog/v1/catalog.proto` | gRPC | catalog-service (Go) | storefront-bff (Node), order-service (Java) |
| `graphql/storefront.graphql` | GraphQL SDL | storefront-bff | storefront-web |
| `xsd/order-v1.xsd` (`urn:larkspan:orders:v1`) | XML Schema | erp-order-service (SOAP, since 2014) | partners, store-admin |

`order-v1.xsd` is frozen: partners integrated against it years ago. A breaking
change means a `v2` namespace beside it, not an edit.

## Generating code

Each service generates its own stubs at build time (`protoc`/`buf generate`,
`xjc`, GraphQL codegen); generated code is not committed here.

```bash
buf lint          # proto style
buf breaking --against '.git#branch=main'
```

## Tests

```bash
npm install
npm test
```

Loads the SDL and the proto, checks the operations consumers depend on are still
there, and validates sample partner messages against `order-v1.xsd` (needs
`xmllint`).

## License

MIT
