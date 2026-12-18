import { test } from 'node:test'
import assert from 'node:assert/strict'
import { z } from 'zod'
import { flattenSchema, inferPropertyEditType, mapSchemaToFormFields } from '../src/utils/flatten.util.ts'

test('integer detection (zod 4)', () => {
  assert.equal(inferPropertyEditType(z.number().int()), 'integer')
  assert.equal(inferPropertyEditType(z.int()), 'integer')
  assert.equal(inferPropertyEditType(z.int32()), 'integer')
  assert.equal(inferPropertyEditType(z.number()), 'real')
  assert.equal(inferPropertyEditType(z.number().min(1)), 'real')
  assert.equal(inferPropertyEditType(z.float64()), 'real')
})

test('date / time detection, string and z.iso forms', () => {
  assert.equal(inferPropertyEditType(z.iso.datetime()), 'date-time')
  assert.equal(inferPropertyEditType(z.iso.date()), 'date')
  assert.equal(inferPropertyEditType(z.iso.time()), 'time')
  assert.equal(inferPropertyEditType(z.string().datetime()), 'date-time')
  assert.equal(inferPropertyEditType(z.string().date()), 'date')
  assert.equal(inferPropertyEditType(z.string().time()), 'time')
})

test('string formats other than date/time are strings', () => {
  assert.equal(inferPropertyEditType(z.string()), 'string')
  assert.equal(inferPropertyEditType(z.email()), 'string')
  assert.equal(inferPropertyEditType(z.string().email()), 'string')
  assert.equal(inferPropertyEditType(z.uuid()), 'string')
})

test('wrappers are unwrapped at any depth', () => {
  assert.equal(inferPropertyEditType(z.string().nullable().optional()), 'string')
  assert.equal(inferPropertyEditType(z.int().optional().nullable()), 'integer')
  assert.equal(inferPropertyEditType(z.iso.date().nullish()), 'date')
  assert.equal(inferPropertyEditType(z.boolean().default(false)), 'boolean')
  assert.equal(inferPropertyEditType(z.enum(['a', 'b']).optional().default('a')), 'static-enum')
  assert.equal(inferPropertyEditType(z.number().readonly()), 'real')
  assert.equal(inferPropertyEditType(z.string().transform((s) => s.trim())), 'string')
})

test('unknown types stay custom', () => {
  assert.equal(inferPropertyEditType(z.array(z.string())), 'custom')
  assert.equal(inferPropertyEditType(z.date()), 'custom')
})

test('flattenSchema unwraps nested objects that are nullable and optional', () => {
  const schema = z.object({
    id: z.int(),
    address: z.object({ street: z.string(), zip: z.string().nullable().optional() }).nullable().optional(),
  })
  assert.deepEqual(Object.keys(flattenSchema(schema)), ['id', 'address.street', 'address.zip'])
})

test('boolean toggle and hint', () => {
  const schema = z.object({ active: z.boolean(), name: z.string() })
  const fields = mapSchemaToFormFields({
    schema,
    extraPropertyOptions: { active: { controlType: 'toggle' }, name: { hint: 'Full name' } },
  })
  const active = fields.find((f) => f.key === 'active')
  const name = fields.find((f) => f.key === 'name')
  assert.equal(active.propertyEditType, 'boolean')
  assert.equal(active.controlType, 'toggle')
  assert.equal(name.hint, 'Full name')
})
