import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, inject as c, mergeModels as l, mergeProps as u, openBlock as d, provide as f, ref as p, renderList as m, renderSlot as h, resolveDynamicComponent as g, toDisplayString as _, toValue as v, unref as y, useModel as b, watch as x, withCtx as S, withModifiers as C } from "vue";
import { QBtn as w, QCheckbox as ee, QDate as T, QIcon as E, QInput as D, QOptionGroup as te, QPopupProxy as ne, QSelect as O, QTime as k, date as A } from "quasar";
import j from "zod";
//#region src/utils/flatten.util.ts
function M(e, t = "") {
	let n = {};
	if (e instanceof j.ZodObject) for (let r in e.shape) {
		let i = e.shape[r], a = t ? `${t}.${r}` : r, o = i._def?.innerType || i;
		o instanceof j.ZodObject ? Object.assign(n, M(o, a)) : n[a] = o;
	}
	return n;
}
function N(e, t) {
	return t.split(".").reduce((e, t) => e?.[t], e);
}
function P(e, t, n) {
	let r = t.split("."), i = v(e);
	r.forEach((e, t) => {
		t === r.length - 1 ? i[e] = n : (i[e] = i[e] ?? {}, i = i[e]);
	});
}
function F(e) {
	return e.charAt(0).toUpperCase() + e.slice(1);
}
function I(e) {
	return F(e.split(".").slice(-1)[0] ?? e);
}
function L(e) {
	let t = e?._def?.innerType ?? e;
	if (t instanceof j.ZodBoolean) return "boolean";
	if (t instanceof j.ZodEnum || t instanceof j.enum) return "static-enum";
	if (t instanceof j.ZodNumber) return (t?._def?.checks ?? []).some((e) => e.kind === "int" || e.check === "int") ? "integer" : "real";
	if (t instanceof j.ZodString) {
		let e = t?._def?.checks ?? [];
		return e.some((e) => e.kind === "datetime" || e.format === "datetime") ? "date-time" : e.some((e) => e.kind === "date" || e.format === "date") ? "date" : e.some((e) => e.kind === "time" || e.format === "time") ? "time" : "string";
	}
	return "custom";
}
function R(e) {
	let t = M(e.schema), n = Object.keys(t), r = e.showProperties, i = e.hideProperties, a = !r || r.includes("*") ? n : r.filter((e) => e !== "*" && e in t), o = new Set((i ?? []).filter((e) => e !== "*" && e in t)), s = i?.includes("*") ? [] : a.filter((e) => !o.has(e)), c = e.editableProperties, l = e.editable ?? !0;
	return s.map((n) => {
		let r = t[n], i = e.extraPropertyOptions?.[n] ?? {}, a = i.propertyEditType ?? L(r), o = !c || c.includes("*") || c.some((e) => e !== "*" && e === n), s = {
			key: n,
			label: i.label ?? I(n),
			propertySchema: i.propertySchema ?? r,
			propertyEditType: a,
			editable: l && o && (i.editable ?? !0),
			clearable: i.clearable
		};
		return i.controlType === "radio" ? {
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
		} : i.controlType === "checkbox" || i.controlType === "toggle" ? {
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
function z(e) {
	let n = (n) => t({
		get: () => {
			let t = N(e.value, n);
			return t ? A.formatDate(t, "HH:mm") : null;
		},
		set: (t) => {
			if (!t) return;
			let [r, i] = t.split(":").map(Number), a = N(e.value, n), o = a ? new Date(a) : /* @__PURE__ */ new Date(), s = new Date(o);
			s.setHours(r, i, 0, 0), P(e.value, n, s.toISOString());
		}
	}), r = (n) => t({
		get: () => {
			let t = N(e.value, n);
			return !t || String(t).length === 0 ? null : A.formatDate(t, "YYYY/MM/DD");
		},
		set: (t) => {
			if (!t) return;
			let [r, i, a] = t.split("/").map(Number), o = new Date(r, i - 1, a);
			P(e.value, n, o.toISOString());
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
var B = Symbol.for("ZodFormI18n");
function V(e, t) {
	t ? t.provide(B, e) : f(B, e);
}
function H(e) {
	return { install(t) {
		t.provide(B, e);
	} };
}
function U() {
	return c(B, null);
}
//#endregion
//#region src/components/ZodForm.vue?vue&type=script&setup=true&lang.ts
var W = { class: "rows q-gutter-sm" }, G = { key: 1 }, K = { key: 0 }, q = { class: "row items-center justify-between" }, re = { key: 0 }, J = /* @__PURE__ */ s({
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
		let l = s, f = {
			confirm: "Confirm",
			reset: "Reset",
			datePickerNow: "Now",
			datePickerClear: "Clear",
			datePickerClose: "Close"
		}, v = U(), j = t(() => ({
			...f,
			...v?.value ?? {},
			...l.i18n ?? {}
		})), M = b(s, "modelValue"), F = b(s, "errors"), I = p(l.schema.parse(M.value)), L = p({}), { dateOrTimeModel: B } = z(I), V = p("date");
		x(() => M.value, (e) => {
			let t = l.schema.safeParse(e ?? {});
			t.success && (I.value = t.data);
		}, { deep: !0 });
		let H = t(() => R({
			schema: l.schema,
			editable: l.editable,
			editableProperties: l.editableProperties,
			extraPropertyOptions: l.extraPropertyOptions,
			showProperties: l.showProperties,
			hideProperties: l.hideProperties
		})), J = t(() => {
			let e = H.value, t = l.order;
			if (!t?.length) return e;
			let n = new Map(e.map((e) => [e.key, e])), r = /* @__PURE__ */ new Set(), i = [];
			for (let e of t) {
				let t = n.get(e);
				t && (i.push(t), r.add(e));
			}
			for (let t of e) r.has(t.key) || i.push(t);
			return i;
		}), Y = t(() => JSON.stringify(I.value) !== JSON.stringify(M.value)), ie = (e, t) => {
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
			let n = ie(e.propertyEditType, t);
			if (P(I.value, e.key, n), F.value[e.key]) {
				let t = { ...F.value };
				delete t[e.key], F.value = t;
			}
		}, Z = async () => {
			let e = l.schema.safeParse(I.value);
			if (!e.success) {
				let t = {};
				for (let n of e.error.issues) {
					let e = n.path.join(".");
					t[e] || (t[e] = n.message);
				}
				F.value = t;
				return;
			}
			(await l.onConfirm?.(e.data) ?? !0) && (M.value = e.data);
		}, Q = () => {
			I.value = l.schema.parse(M.value), F.value = {};
		}, $ = (e) => e === "date" || e === "date-time" && V.value === "date" ? "date" : e === "time" || e === "date-time" && V.value === "time" ? "time" : "date";
		return c({
			confirm: Z,
			reset: Q,
			get isDirty() {
				return Y.value;
			}
		}), (t, s) => (d(), i("div", W, [(d(!0), i(e, null, m(J.value, (c) => (d(), i(e, { key: c.key }, [c.propertyEditType === "string" && c.controlType === "text" ? (d(), n(y(D), {
			key: 0,
			"model-value": y(N)(I.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			disable: !c.editable,
			label: c.label,
			error: !!F.value[c.key],
			"error-message": F.value[c.key]
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"disable",
			"label",
			"error",
			"error-message"
		])) : c.propertyEditType === "string" && c.controlType === "textarea" ? (d(), n(y(D), {
			key: 1,
			"model-value": y(N)(I.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			disable: !c.editable,
			label: c.label,
			type: "textarea",
			rows: c.rows ?? 3,
			error: !!F.value[c.key],
			"error-message": F.value[c.key]
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"disable",
			"label",
			"rows",
			"error",
			"error-message"
		])) : c.propertyEditType === "real" || c.propertyEditType === "integer" ? (d(), n(y(D), {
			key: 2,
			"model-value": y(N)(I.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			error: !!F.value[c.key],
			"error-message": F.value[c.key],
			type: "number"
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable",
			"error",
			"error-message"
		])) : c.propertyEditType === "boolean" ? (d(), n(y(ee), {
			key: 3,
			"model-value": y(N)(I.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			error: !!F.value[c.key],
			"error-message": F.value[c.key]
		}, null, 8, [
			"model-value",
			"onUpdate:modelValue",
			"label",
			"disable",
			"error",
			"error-message"
		])) : c.propertyEditType === "foreign-key" || c.propertyEditType === "static-enum" ? (d(), i(e, { key: 4 }, [c.controlType === "select" ? (d(), n(y(O), {
			key: 0,
			"model-value": y(N)(I.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			options: c.options,
			"option-label": c.optionLabel,
			"option-value": c.optionValue,
			multiple: c.multiple,
			error: !!F.value[c.key],
			"error-message": F.value[c.key],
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
			"error-message"
		])) : c.controlType === "checkbox" || c.controlType === "toggle" || c.controlType === "radio" ? (d(), i("div", G, [c.label ? (d(), i("span", K, _(c.label), 1)) : r("", !0), o(y(te), {
			type: c.controlType,
			"model-value": y(N)(I.value, c.key),
			"onUpdate:modelValue": (e) => X(c, e),
			label: c.label,
			disable: !c.editable,
			options: c.options,
			"option-label": c.optionLabel,
			"option-value": c.optionValue,
			error: !!F.value[c.key],
			"error-message": F.value[c.key]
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
		].includes(c.propertyEditType) ? (d(), n(y(D), {
			key: 5,
			"model-value": y(A).formatDate(y(N)(I.value, c.key), c.propertyEditType === "date" ? "DD-MM-YYYY" : c.propertyEditType === "time" ? "HH:mm" : "DD-MM-YYYY HH:mm"),
			label: c.label,
			disable: !c.editable,
			error: !!F.value[c.key],
			"error-message": F.value[c.key],
			onClick: (e) => c.editable ? L.value[c.key]?.show() : null
		}, {
			append: S(() => [o(y(ne), {
				ref_for: !0,
				ref: (e) => L.value[c.key] = e,
				cover: "",
				"transition-show": "scale",
				"transition-hide": "scale",
				onBeforeShow: s[0] ||= (e) => V.value = "date"
			}, {
				default: S(() => [(d(), n(g($(c.propertyEditType) === "date" ? y(T) : y(k)), u({
					modelValue: y(B)(c.key, $(c.propertyEditType)).value,
					"onUpdate:modelValue": (e) => y(B)(c.key, $(c.propertyEditType)).value = e
				}, { ref_for: !0 }, $(c.propertyEditType) === "date" ? { firstDayOfWeek: "1" } : { format24h: !0 }, { "onUpdate:modelValue": (e) => c.propertyEditType === "date-time" && V.value === "date" ? V.value = "time" : null }), {
					default: S(() => [a("div", q, [
						o(y(w), {
							label: j.value.datePickerNow,
							color: "primary",
							flat: "",
							onClick: () => (X(c, (/* @__PURE__ */ new Date()).toISOString()), L.value[c.key]?.hide())
						}, null, 8, ["label", "onClick"]),
						y(N)(I.value, c.key) === void 0 ? r("", !0) : (d(), n(y(w), {
							key: 0,
							label: j.value.datePickerClear,
							color: "primary",
							flat: "",
							onClick: () => (X(c, void 0), L.value[c.key]?.hide())
						}, null, 8, ["label", "onClick"])),
						o(y(w), {
							label: j.value.datePickerClose,
							color: "primary",
							flat: "",
							onClick: C((e) => L.value[c.key]?.hide(), ["stop"])
						}, null, 8, ["label", "onClick"])
					])]),
					_: 2
				}, 1040, ["modelValue", "onUpdate:modelValue"]))]),
				_: 2
			}, 1536), o(y(E), {
				name: "event",
				onClick: C((e) => c.editable ? L.value[c.key]?.show() : null, ["stop"])
			}, null, 8, ["onClick"])]),
			_: 2
		}, 1032, [
			"model-value",
			"label",
			"disable",
			"error",
			"error-message",
			"onClick"
		])) : c.propertyEditType === "custom" ? h(t.$slots, `field-${c.key}`, {
			key: 6,
			field: c,
			modelValue: y(N)(I.value, c.key),
			updateModelValue: (e) => X(c, e)
		}) : r("", !0)], 64))), 128)), l.showActions === !1 ? r("", !0) : (d(), i("div", re, [l.actions?.includes("confirm") ? (d(), n(y(w), {
			key: 0,
			onClick: Z,
			label: j.value.confirm,
			disable: !l.editable || !Y.value
		}, null, 8, ["label", "disable"])) : r("", !0), l.actions?.includes("reset") ? (d(), n(y(w), {
			key: 1,
			onClick: Q,
			label: j.value.reset,
			disable: !l.editable || !Y.value
		}, null, 8, ["label", "disable"])) : r("", !0)]))]));
	}
});
//#endregion
export { U as i, H as n, V as r, J as t };

//# sourceMappingURL=ZodForm-BevuJKp7.js.map