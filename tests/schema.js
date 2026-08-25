const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Ajv = require('ajv');

const extensionId = 'https://stac-extensions.github.io/language/v1.0.0/schema.json';
const schemaPath = path.join(__dirname, '..', 'json-schema', 'schema.json');
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const validate = new Ajv({allErrors: true, strict: false}).compile(schema);

function assertInvalidHreflang(document, path) {
  assert.equal(validate(document), false);
  assert.ok(
    validate.errors.some(error => error.instancePath === path),
    `expected a validation error at ${path}`
  );
}

assertInvalidHreflang(
  {
    stac_version: '1.1.0',
    stac_extensions: [extensionId],
    type: 'Catalog',
    language: {code: 'en'},
    links: [
      {
        rel: 'alternate',
        href: 'de/catalog.json',
        hreflang: 123
      }
    ]
  },
  '/links/0/hreflang'
);

assertInvalidHreflang(
  {
    stac_version: '1.1.0',
    stac_extensions: [extensionId],
    type: 'Feature',
    properties: {language: {code: 'en'}},
    links: [],
    assets: {
      metadata: {
        href: 'metadata.xml',
        hreflang: 123
      }
    }
  },
  '/assets/metadata/hreflang'
);

console.log('Invalid hreflang values are rejected on links and assets.');
