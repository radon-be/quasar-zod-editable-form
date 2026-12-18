import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, inject as c, mergeModels as l, mergeProps as ee, openBlock as u, provide as d, ref as f, renderList as p, renderSlot as m, resolveDynamicComponent as h, toDisplayString as g, toRaw as te, toValue as _, unref as v, useModel as y, useSlots as ne, watch as b, withCtx as x, withModifiers as S } from "vue";
import { QBtn as C, QCheckbox as re, QDate as ie, QIcon as ae, QInput as w, QOptionGroup as oe, QPopupProxy as se, QSelect as T, QTime as E, QToggle as D, date as O } from "quasar";
import k from "zod";
//#region src/utils/flatten.util.ts
function A(e, t = "") {
	let n = {}, r = N(e);
	if (r instanceof k.ZodObject) for (let e in r.shape) {
		let i = r.shape[e], a = t ? `${t}.${e}` : e, o = N(i);
		o instanceof k.ZodObject ? Object.assign(n, A(o, a)) : n[a] = o;
	}
	return n;
}
var j = new Set([
	"optional",
	"nullable",
	"default",
	"prefault",
	"readonly",
	"catch",
	"nonoptional"
]);
function M(e) {
	let t = e;
	return t?._zod?.def ?? t?._def;
}
function N(e) {
	let t = e;
	for (let e = 0; e < 32; e++) {
		let e = M(t);
		if (!e) break;
		if (j.has(e.type) && e.innerType) t = e.innerType;
		else if (e.type === "pipe" && e.in) t = e.in;
		else break;
	}
	return t;
}
function P(e) {
	let t = M(e);
	if (!t) return [];
	let n = [];
	typeof t.format == "string" && n.push(t.format);
	for (let e of t.checks ?? []) {
		let t = M(e);
		typeof t?.format == "string" && n.push(t.format);
	}
	return n;
}
var F = new Set([
	"safeint",
	"int32",
	"uint32"
]);
function I(e, t) {
	return t.split(".").reduce((e, t) => e?.[t], e);
}
function L(e, t, n) {
	let r = t.split("."), i = _(e);
	r.forEach((e, t) => {
		t === r.length - 1 ? i[e] = n : (i[e] = i[e] ?? {}, i = i[e]);
	});
}
function R(e) {
	return e.charAt(0).toUpperCase() + e.slice(1);
}
function z(e) {
	return R(e.split(".").slice(-1)[0] ?? e);
}
function B(e) {
	let t = N(e), n = M(t)?.type;
	if (n === "boolean") return "boolean";
	if (n === "enum") return "static-enum";
	if (n === "number") return P(t).some((e) => F.has(e)) ? "integer" : "real";
	if (n === "string") {
		let e = P(t);
		return e.includes("datetime") ? "date-time" : e.includes("date") ? "date" : e.includes("time") ? "time" : "string";
	}
	return "custom";
}
function V(e) {
	let t = A(e.schema), n = Object.keys(t), r = e.showProperties, i = e.hideProperties, a = !r || r.includes("*") ? n : r.filter((e) => e !== "*" && e in t), o = new Set((i ?? []).filter((e) => e !== "*" && e in t)), s = i?.includes("*") ? [] : a.filter((e) => !o.has(e)), c = e.editableProperties, l = e.editable ?? !0;
	return s.map((n) => {
		let r = t[n], i = e.extraPropertyOptions?.[n] ?? {}, a = i.propertyEditType ?? B(r), o = !c || c.includes("*") || c.some((e) => e !== "*" && e === n), s = {
			key: n,
			label: i.label ?? z(n),
			propertySchema: i.propertySchema ?? r,
			propertyEditType: a,
			editable: l && o && (i.editable ?? !0),
			clearable: i.clearable,
			hint: i.hint
		};
		return a === "boolean" && i.controlType === "toggle" && !i.options ? {
			...s,
			controlType: "toggle"
		} : i.controlType === "radio" ? {
			...s,
			controlType: "radio",
			options: i.options,
			optionLabel: i.optionLabel,
			optionValue: i.optionValue
		} : i.controlType === "select" ? {
			...s,
			controlType: "select",
			options: i.options,
			optionLabel: i.optionLabel,
			optionValue: i.optionValue,
			multiple: i.multiple
		} : (i.controlType === "checkbox" || i.controlType === "toggle") && "options" in i && i.options ? {
			...s,
			controlType: i.controlType,
			options: i.options,
			optionLabel: i.optionLabel,
			optionValue: i.optionValue
		} : a === "string" && i.controlType === "textarea" ? {
			...s,
			controlType: "textarea",
			rows: i.rows
		} : a === "string" && (!i.controlType || i.controlType === "text") ? {
			...s,
			controlType: "text"
		} : s;
	});
}
//#endregion
//#region src/composables/datetime-composables.ts
function H(e) {
	let n = (n) => t({
		get: () => {
			let t = I(e.value, n);
			return t ? O.formatDate(t, "HH:mm") : null;
		},
		set: (t) => {
			if (!t) return;
			let [r, i] = t.split(":").map(Number), a = I(e.value, n), o = a ? new Date(a) : /* @__PURE__ */ new Date(), s = new Date(o);
			s.setHours(r, i, 0, 0), L(e.value, n, s.toISOString());
		}
	}), r = (n) => t({
		get: () => {
			let t = I(e.value, n);
			return !t || String(t).length === 0 ? null : O.formatDate(t, "YYYY/MM/DD");
		},
		set: (t) => {
			if (!t) return;
			let [r, i, a] = t.split("/").map(Number), o = new Date(r, i - 1, a);
			L(e.value, n, o.toISOString());
		}
	});
	return {
		dateModel: r,
		timeModel: n,
		dateOrTimeModel: (e, t) => t === "date" ? r(e) : n(e)
	};
}
//#endregion
//#region src/composables/useZodFormI18n.ts
var U = Symbol.for("ZodFormI18n");
function W(e, t) {
	t ? t.provide(U, e) : d(U, e);
}
function G(e) {
	return { install(t) {
		t.provide(U, e);
	} };
}
function K() {
	return c(U, null);
}
//#endregion
//#region src/components/ZodForm.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "rows q-gutter-sm" }, le = { key: 1 }, q = { key: 0 }, ue = { class: "row items-center justify-between" }, de = { key: 0 }, J = /* @__PURE__ */ s({
	inheritAttrs: !1,
	__name: "ZodForm",
	props: /* @__PURE__ */ l({
		modelKey: {},
		schema: {},
		showProperties: {},
		hideProperties: {},
		editableProperties: {},
		editable: {
			type: Boolean,
			default: !0
		},
		extraPropertyOptions: {},
		actions: { default: () => ["confirm", "reset"] },
		showActions: {
			type: Boolean,
			default: !0
		},
		confirmRequiresChange: {
			type: Boolean,
			default: !0
		},
		i18n: {},
		order: {},
		onConfirm: {}
	}, {
		modelValue: { default: () => ({}) },
		modelModifiers: {},
		errors: { default: () => ({}) },
		errorsModifiers: {}
	}),
	emits: ["update:modelValue", "update:errors"],
	setup(s, { expose: c }) {
		let l = s, d = {
			confirm: "Confirm",
			reset: "Reset",
			datePickerNow: "Now",
			datePickerClear: "Clear",
			datePickerClose: "Close"
		}, _ = K(), k = t(() => ({
			...d,
			..._?.value ?? {},
			...l.i18n ?? {}
		})), A = y(s, "modelValue"), j = y(s, "errors"), M = ne();
		function N(e) {
			let t = te(e);
			try {
				return structuredClone(t);
			} catch {
				return t == null ? t : JSON.parse(JSON.stringify(t));
			}
		}
		function P(e) {
			let t = l.schema.safeParse(e ?? {});
			return t.success ? t.data : N(e ?? {});
		}
		let F = f(P(A.value)), R = f({}), { dateOrTimeModel: z } = H(F), B = f("date");
		b(() => A.value, (e) => {
			F.value = P(e);
		}, { deep: !0 });
		let U = t(() => V({
			schema: l.schema,
			editable: l.editable,
			editableProperties: l.editableProperties,
			extraPropertyOptions: l.extraPropertyOptions,
			showProperties: l.showProperties,
			hideProperties: l.hideProperties
		})), W = t(() => {
			let e = U.value, t = l.order;
			if (!t?.length) return e;
			let n = new Map(e.map((e) => [e.key, e])), r = /* @__PURE__ */ new Set(), i = [];
			for (let e of t) {
				let t = n.get(e);
				t && (i.push(t), r.add(e));
			}
			for (let t of e) r.has(t.key) || i.push(t);
			return i;
		}), G = t(() => P(A.value)), J = t(() => JSON.stringify(F.value) !== JSON.stringify(G.value)), Y = /* @__PURE__ */ new Set();
		b(W, (e) => {
			for (let t of e) t.propertyEditType !== "custom" || M[`field-${t.key}`] || Y.has(t.key) || (Y.add(t.key), console.warn(`[ZodForm] Field "${t.key}" has a schema type ZodForm can't edit. Provide a #field-${t.key} slot or set extraPropertyOptions.propertyEditType.`));
		}, { immediate: !0 });
		let fe = (e) => {
			if (e == null) return "";
			if (typeof e == "object") try {
				return JSON.stringify(e);
			} catch {
				return String(e);
			}
			return String(e);
		}, pe = (e, t) => {
			if (e === "integer") {
				if (t === "" || t == null) return;
				let e = Number.parseInt(String(t), 10);
				return Number.isNaN(e) ? t : e;
			}
			if (e === "real") {
				if (t === "" || t == null) return;
				let e = Number(String(t));
				return Number.isNaN(e) ? t : e;
			}
			return t;
		}, X = (e, t) => {
			let n = pe(e.propertyEditType, t);
			if (L(F.value, e.key, n), j.value[e.key]) {
				let t = { ...j.value };
				delete t[e.key], j.value = t;
			}
		}, Z = async () => {
			let e = l.schema.safeParse(F.value);
			if (!e.success) {
				let t = {};
				for (let n of e.error.issues) {
					let e = n.path.join(".");
					t[e] || (t[e] = n.message);
				}
				j.value = t;
				return;
			}
			(await l.onConfirm?.(e.data) ?? !0) && (A.value = e.data);
		}, Q = () => {
			F.value = P(A.value), j.value = {};
		}, $ = (e) => e === "date" || e === "date-time" && B.value === "date" ? "date" : e === "time" || e === "date-time" && B.value === "time" ? "time" : "date";
		return c({
			confirm: Z,
			reset: Q,
			get isDirty() {
				return J.value;
			}
		}), (t, s) => (u(), i("div", ce, [(u(!0), i(e, null, p(W.value, (c) => (u(), i(e, { key: c.key }, [c.propertyEditType === "string" && c.controlType === "text" ? (u(), n(v(w), {
			key: 0,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			disable: !c.editable,
			label: c.label,
			error: !!j.value[c.key],
			"error-message": j.value[c.key],
			hint: c.hint
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"disable",
			"label",
			"error",
			"error-message",
			"hint"
		])) : c.propertyEditType === "string" && c.controlType === "textarea" ? (u(), n(v(w), {
			key: 1,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			disable: !c.editable,
			label: c.label,
			type: "textarea",
			rows: c.rows ?? 3,
			error: !!j.value[c.key],
			"error-message": j.value[c.key],
			hint: c.hint
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"disable",
			"label",
			"rows",
			"error",
			"error-message",
			"hint"
		])) : c.propertyEditType === "real" || c.propertyEditType === "integer" ? (u(), n(v(w), {
			key: 2,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			error: !!j.value[c.key],
			"error-message": j.value[c.key],
			hint: c.hint,
			type: "number"
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable",
			"error",
			"error-message",
			"hint"
		])) : c.propertyEditType === "boolean" && c.controlType === "toggle" ? (u(), n(v(D), {
			key: 3,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable"
		])) : c.propertyEditType === "boolean" ? (u(), n(v(re), {
			key: 4,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			error: !!j.value[c.key],
			"error-message": j.value[c.key]
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable",
			"error",
			"error-message"
		])) : c.propertyEditType === "foreign-key" || c.propertyEditType === "static-enum" ? (u(), i(e, { key: 5 }, [c.controlType === "select" ? (u(), n(v(T), {
			key: 0,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			options: c.options,
			"option-label": c.optionLabel,
			"option-value": c.optionValue,
			multiple: c.multiple,
			error: !!j.value[c.key],
			"error-message": j.value[c.key],
			hint: c.hint,
			"emit-value": "",
			"map-options": "",
			"options-dense": ""
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable",
			"options",
			"option-label",
			"option-value",
			"multiple",
			"error",
			"error-message",
			"hint"
		])) : c.controlType === "checkbox" || c.controlType === "toggle" || c.controlType === "radio" ? (u(), i("div", le, [c.label ? (u(), i("span", q, g(c.label), 1)) : r("", !0), o(v(oe), {
			type: c.controlType,
			"model-value": v(I)(F.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			options: c.options,
			"option-label": c.optionLabel,
			"option-value": c.optionValue,
			error: !!j.value[c.key],
			"error-message": j.value[c.key]
		}, null, 8, [
			"type",
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable",
			"options",
			"option-label",
			"option-value",
			"error",
			"error-message"
		])])) : r("", !0)], 64)) : [
			"date",
			"time",
			"date-time"
		].includes(c.propertyEditType) ? (u(), n(v(w), {
			key: 6,
			"model-value": v(O).formatDate(v(I)(F.value, c.key), c.propertyEditType === "date" ? "DD-MM-YYYY" : c.propertyEditType === "time" ? "HH:mm" : "DD-MM-YYYY HH:mm"),
			label: c.label,
			disable: !c.editable,
			error: !!j.value[c.key],
			"error-message": j.value[c.key],
			hint: c.hint,
			onClick: (e) => c.editable ? R.value[c.key]?.show() : null
		}, {
			append: x(() => [o(v(se), {
				ref_for: !0,
				ref: (e) => R.value[c.key] = e,
				cover: "",
				"transition-show": "scale",
				"transition-hide": "scale",
				onBeforeShow: s[0] ||= (e) => B.value = "date"
			}, {
				default: x(() => [(u(), n(h($(c.propertyEditType) === "date" ? v(ie) : v(E)), ee({
					modelValue: v(z)(c.key, $(c.propertyEditType)).value,
					"onUpdate:modelValue": (e) => v(z)(c.key, $(c.propertyEditType)).value = e
				}, { ref_for: !0 }, $(c.propertyEditType) === "date" ? { firstDayOfWeek: "1" } : { format24h: !0 }, { "onUpdate:modelValue": (e) => c.propertyEditType === "date-time" && B.value === "date" ? B.value = "time" : null }), {
					default: x(() => [a("div", ue, [
						o(v(C), {
							label: k.value.datePickerNow,
							color: "primary",
							flat: "",
							onClick: () => (X(c, (/* @__PURE__ */ new Date()).toISOString()), R.value[c.key]?.hide())
						}, null, 8, ["label", "onClick"]),
						v(I)(F.value, c.key) === void 0 ? r("", !0) : (u(), n(v(C), {
							key: 0,
							label: k.value.datePickerClear,
							color: "primary",
							flat: "",
							onClick: () => (X(c, void 0), R.value[c.key]?.hide())
						}, null, 8, ["label", "onClick"])),
						o(v(C), {
							label: k.value.datePickerClose,
							color: "primary",
							flat: "",
							onClick: S((e) => R.value[c.key]?.hide(), ["stop"])
						}, null, 8, ["label", "onClick"])
					])]),
					_: 2
				}, 1040, ["modelValue", "onUpdate:modelValue"]))]),
				_: 2
			}, 1536), o(v(ae), {
				name: "event",
				onClick: S((e) => c.editable ? R.value[c.key]?.show() : null, ["stop"])
			}, null, 8, ["onClick"])]),
			_: 2
		}, 1032, [
			"model-value",
			"label",
			"disable",
			"error",
			"error-message",
			"hint",
			"onClick"
		])) : c.propertyEditType === "custom" ? (u(), i(e, { key: 7 }, [v(M)[`field-${c.key}`] ? m(t.$slots, `field-${c.key}`, {
			key: 0,
			field: c,
			modelValue: v(I)(F.value, c.key),
			updateModelValue: (e) => X(c, e)
		}) : (u(), n(v(w), {
			key: 1,
			"model-value": fe(v(I)(F.value, c.key)),
			label: c.label,
			hint: `No editor for this field type. Provide a #field-${c.key} slot or set extraPropertyOptions.propertyEditType.`,
			error: !!j.value[c.key],
			"error-message": j.value[c.key],
			readonly: "",
			disable: ""
		}, null, 8, [
			"model-value",
			"label",
			"hint",
			"error",
			"error-message"
		]))], 64)) : r("", !0)], 64))), 128)), l.showActions === !1 ? r("", !0) : (u(), i("div", de, [l.actions?.includes("confirm") ? (u(), n(v(C), {
			key: 0,
			onClick: Z,
			label: k.value.confirm,
			disable: !l.editable || l.confirmRequiresChange && !J.value
		}, null, 8, ["label", "disable"])) : r("", !0), l.actions?.includes("reset") ? (u(), n(v(C), {
			key: 1,
			onClick: Q,
			label: k.value.reset,
			disable: !l.editable || !J.value
		}, null, 8, ["label", "disable"])) : r("", !0)]))]));
	}
});
//#endregion
export { K as i, G as n, W as r, J as t };

//# sourceMappingURL=ZodForm-Cf51JVq8.js.map