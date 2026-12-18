import { toValue, type MaybeRefOrGetter } from 'vue'
import z from 'zod'
import type {
  ExtraPropertyOptions,
  PropertyEditControlType,
  PropertyEditType,
  PropertyKeyType,
} from '../types/form.type'

/**
 * Flatten complex classes to dot-noted-properties
 *
 * const health = { type: 'default', office: { name: 'health office', meta: { foo: 'bar' }}}
 *
 * outputs: { type: 'default', 'office.name': 'health office', 'office.meta.foo': 'bar' }
 *
 * @param schema z.ZodTypeAny
 * @param prefix String - Mostly used recursively
 * @returns
 */
export function flattenSchema(schema: z.ZodTypeAny, prefix = ''): Record<string, z.ZodTypeAny> {
  const flat: Record<string, z.ZodTypeAny> = {}
  const root = unwrapSchema(schema)

  if (root instanceof z.ZodObject) {
    for (const key in root.shape) {
      const fieldSchema = root.shape[key] as z.ZodTypeAny
      const newKey = prefix ? `${prefix}.${key}` : key

      // unwrap optional / nullable / default / readonly ... at any depth
      const unwrapped = unwrapSchema(fieldSchema)

      if (unwrapped instanceof z.ZodObject) {
        Object.assign(flat, flattenSchema(unwrapped, newKey))
      } else {
        flat[newKey] = unwrapped
      }
    }
  }

  return flat
}

// Wrapper types whose `innerType` is the schema that describes the editable value.
const WRAPPER_TYPES = new Set(['optional', 'nullable', 'default', 'prefault', 'readonly', 'catch', 'nonoptional'])

function getDef(schema: unknown): Record<string, any> | undefined {
  const s = schema as any
  return s?._zod?.def ?? s?._def
}

/**
 * Strip wrappers (optional, nullable, default, readonly, catch, ...) in a loop, so that
 * `z.string().nullable().optional()` resolves to the `z.string()` inside. A pipe (as created by
 * `.transform()` or `.pipe()`) resolves to its input side, since that is the value the form edits.
 */
export function unwrapSchema(schema: z.ZodTypeAny): z.ZodTypeAny {
  let current: any = schema
  for (let depth = 0; depth < 32; depth++) {
    const def = getDef(current)
    if (!def) break
    if (WRAPPER_TYPES.has(def.type) && def.innerType) current = def.innerType
    else if (def.type === 'pipe' && def.in) current = def.in
    else break
  }
  return current
}

/** Formats set on the schema itself (`z.int()`, `z.iso.date()`) or through a format check (`.int()`, `.date()`). */
function getFormats(schema: unknown): string[] {
  const def = getDef(schema)
  if (!def) return []
  const formats: string[] = []
  if (typeof def.format === 'string') formats.push(def.format)
  for (const check of def.checks ?? []) {
    const checkDef = getDef(check)
    if (typeof checkDef?.format === 'string') formats.push(checkDef.format)
  }
  return formats
}

const INTEGER_FORMATS = new Set(['safeint', 'int32', 'uint32'])

// safely get nested value
export function getNestedValue(obj: any, path: string) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}

// safely set nested value
export function setNestedValue<T extends object>(obj: MaybeRefOrGetter<T>, path: string, value: unknown) {
  const keys = path.split('.')
  let curr: any = toValue(obj)
  keys.forEach((k, i) => {
    if (i === keys.length - 1) {
      curr[k] = value
    } else {
      curr[k] = curr[k] ?? {}
      curr = curr[k]
    }
  })
}

type FormFieldMetaBase<K extends string = string> = {
  key: K
  label: string
  propertyEditType: PropertyEditType
  propertySchema: z.ZodTypeAny
  editable: boolean
  clearable?: boolean
  hint?: string
}

type FormFieldMetaBooleanToggle<K extends string = string> = FormFieldMetaBase<K> & {
  controlType: 'toggle'
  options?: never
  optionLabel?: never
  optionValue?: never
  multiple?: never
  rows?: never
}

type FormFieldMetaNoComponent<K extends string = string> = FormFieldMetaBase<K> & {
  controlType?: never
  options?: never
  optionLabel?: never
  optionValue?: never
  multiple?: never
  rows?: never
}

type FormFieldMetaText<K extends string = string> = FormFieldMetaBase<K> & {
  controlType?: 'text'
  rows?: never
}

type FormFieldMetaTextarea<K extends string = string> = FormFieldMetaBase<K> & {
  controlType: 'textarea'
  rows?: number
}

type FormFieldMetaSelect<K extends string = string> = FormFieldMetaBase<K> & {
  controlType: Extract<PropertyEditControlType, 'select'>
  options: Record<string, unknown>[]
  optionLabel: string
  optionValue: string
  multiple?: boolean
  rows?: never
}

type FormFieldMetaToggleOrCheckbox<K extends string = string> = FormFieldMetaBase<K> & {
  controlType: Extract<PropertyEditControlType, 'toggle' | 'checkbox'>
  options: Record<string, unknown>[]
  optionLabel: string
  optionValue: string
  multiple?: never
  rows?: never
}

type FormFieldMetaRadio<K extends string = string> = FormFieldMetaBase<K> & {
  controlType: Extract<PropertyEditControlType, 'radio'>
  options: Record<string, unknown>[]
  optionLabel: string
  optionValue: string
  multiple?: never
  rows?: never
}

export type FormFieldMeta<K extends string = string> =
  | FormFieldMetaNoComponent<K>
  | FormFieldMetaText<K>
  | FormFieldMetaTextarea<K>
  | FormFieldMetaBooleanToggle<K>
  | FormFieldMetaSelect<K>
  | FormFieldMetaToggleOrCheckbox<K>
  | FormFieldMetaRadio<K>

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function defaultLabel(path: string) {
  return capitalize(path.split('.').slice(-1)[0] ?? path)
}

export function inferPropertyEditType(schema: z.ZodTypeAny): PropertyEditType {
  const unwrapped = unwrapSchema(schema)
  // Use the zod 4 def type, not instanceof: z.int() is a ZodNumberFormat and z.iso.date() / z.email() are not ZodString.
  const type = getDef(unwrapped)?.type

  if (type === 'boolean') return 'boolean'
  if (type === 'enum') return 'static-enum'

  if (type === 'number') {
    return getFormats(unwrapped).some((f) => INTEGER_FORMATS.has(f)) ? 'integer' : 'real'
  }

  if (type === 'string') {
    const formats = getFormats(unwrapped)
    if (formats.includes('datetime')) return 'date-time'
    if (formats.includes('date')) return 'date'
    if (formats.includes('time')) return 'time'
    return 'string'
  }

  return 'custom'
}

export function mapSchemaToFormFields<TSchema extends z.ZodTypeAny>(args: {
  schema: TSchema
  editable?: boolean
  editableProperties?: Array<PropertyKeyType<z.infer<TSchema>> | '*'>
  extraPropertyOptions?: Partial<Record<PropertyKeyType<z.infer<TSchema>>, ExtraPropertyOptions>>
  showProperties?: Array<PropertyKeyType<z.infer<TSchema>> | '*'>
  hideProperties?: Array<PropertyKeyType<z.infer<TSchema>> | '*'>
}) {
  type Row = z.infer<TSchema>
  type Key = PropertyKeyType<Row>

  const flat = flattenSchema(args.schema) as Record<Key, z.ZodTypeAny>
  const allKeys = Object.keys(flat) as Key[]

  const show = args.showProperties
  const hide = args.hideProperties

  const allowAllVisible = !show || show.includes('*')

  const shownKeys: Key[] = allowAllVisible ? allKeys : show.filter((k): k is Key => k !== '*' && k in flat)

  const hideSet = new Set<Key>((hide ?? []).filter((k): k is Key => k !== '*' && k in flat))

  const hideAll = !!hide?.includes('*')

  const keys: Key[] = hideAll ? [] : shownKeys.filter((k) => !hideSet.has(k))

  const editableProps = args.editableProperties
  const editableGlobal = args.editable ?? true

  return keys.map<FormFieldMeta<Key>>((key) => {
    const schema = flat[key]
    const extra = args.extraPropertyOptions?.[key] ?? {}
    const propertyEditType = extra.propertyEditType ?? inferPropertyEditType(schema)

    const editableByProp =
      !editableProps || editableProps.includes('*') || editableProps.some((k): k is Key => k !== '*' && k === key)

    const base = {
      key,
      label: extra.label ?? defaultLabel(key),
      propertySchema: (extra.propertySchema as z.ZodTypeAny) ?? schema,
      propertyEditType,
      editable: editableGlobal && editableByProp && (extra.editable ?? true),
      clearable: extra.clearable,
      hint: extra.hint,
    }

    if (propertyEditType === 'boolean' && extra.controlType === 'toggle' && !extra.options) {
      return {
        ...base,
        controlType: 'toggle',
      }
    }

    if (extra.controlType === 'radio') {
      return {
        ...base,
        controlType: 'radio',
        options: extra.options,
        optionLabel: extra.optionLabel,
        optionValue: extra.optionValue,
      }
    }

    if (extra.controlType === 'select') {
      return {
        ...base,
        controlType: 'select',
        options: extra.options,
        optionLabel: extra.optionLabel,
        optionValue: extra.optionValue,
        multiple: extra.multiple,
      }
    }

    if ((extra.controlType === 'checkbox' || extra.controlType === 'toggle') && 'options' in extra && extra.options) {
      return {
        ...base,
        controlType: extra.controlType,
        options: extra.options,
        optionLabel: extra.optionLabel,
        optionValue: extra.optionValue,
      }
    }

    if (propertyEditType === 'string' && extra.controlType === 'textarea') {
      return {
        ...base,
        controlType: 'textarea',
        rows: extra.rows,
      }
    }

    if (propertyEditType === 'string' && (!extra.controlType || extra.controlType === 'text')) {
      return {
        ...base,
        controlType: 'text',
      }
    }

    return base
  })
}
