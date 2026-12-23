import { $ as e, A as t, H as n, V as r, Z as i, k as a } from "./main-0qRvp8tD.js";
import { t as o } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeClass as _, onBeforeUnmount as v, onMounted as y, openBlock as b, renderList as x, renderSlot as S, resolveComponent as ee, resolveDirective as C, toDisplayString as w, toRaw as te, unref as T, withCtx as E, withDirectives as D, withKeys as O, withModifiers as k } from "vue";
import { debounce as A } from "es-toolkit/function";
import { useI18n as j } from "vue-i18n";
// src/fixtures/geosearch/components/search-bar.vue?vue&type=script&setup=true&lang.ts
var M = { class: "rv-geosearch-bar relative h-26 mx-8 mb-8" }, N = [
	"placeholder",
	"value",
	"aria-label"
], P = { class: "absolute inset-y-0 right-8 grid w-10 place-content-center" }, F = ["aria-label", "content"], I = /* @__PURE__ */ h({
	__name: "search-bar",
	setup(e) {
		let { t } = j(), n = a(), i = r(), o = c(() => n.searchVal), s = c(() => [
			"\"",
			"$",
			"!",
			"*",
			"+",
			"?",
			"^",
			"{",
			"}",
			"(",
			")",
			"|",
			"[",
			"]"
		].filter((e) => n.searchVal.includes(e)).join("")), l = (e) => {
			n.setSearchTerm(e);
		}, m = A((e) => {
			l(e);
		}, 500);
		return (e, n) => {
			let r = C("tippy");
			return b(), d("div", M, [f("input", {
				type: "text",
				class: _(["border-b w-full text-base py-8 outline-none focus:shadow-outline border-gray-600 h-full min-w-0", { "border-yellow-500": s.value }]),
				placeholder: T(t)("geosearch.searchText"),
				value: o.value,
				onInput: n[0] ||= (e) => T(m)(e.target.value),
				onKeyup: n[1] ||= O((e) => {
					T(i).mobileView && e.target.blur();
				}, ["enter"]),
				"aria-label": T(t)("geosearch.searchText"),
				onKeypress: n[2] ||= O(k(() => {}, ["prevent"]), ["enter"]),
				enterkeyhint: "done"
			}, null, 42, N), f("span", P, [s.value ? D((b(), d("button", {
				key: 0,
				class: "cursor-default",
				"aria-label": T(t)("geosearch.badChars", { chars: s.value }),
				content: T(t)("geosearch.badChars", { chars: s.value })
			}, [...n[3] ||= [p(" ⚠ ", -1)]], 8, F)), [[r]]) : u("", !0)])]);
		};
	}
}), L = { class: "rv-geosearch-top-filters sm:flex items-center w-full ml-8 mb-14" }, R = { class: "w-fit inline-block sm:w-1/2 h-26 mb-8 sm:mb-0 pr-16 sm:pr-0" }, z = ["value", "aria-label"], B = {
	value: "",
	disabled: "",
	hidden: ""
}, V = ["value"], H = { class: "sm:w-1/2 h-26 sm:mx-16 flex" }, U = ["value", "aria-label"], W = {
	value: "",
	disabled: "",
	hidden: ""
}, G = ["value"], K = [
	"disabled",
	"content",
	"aria-label"
], q = /* @__PURE__ */ h({
	__name: "top-filters",
	setup(e) {
		let { t } = j(), n = a(), r = c(() => n.provinceList), i = c(() => n.sourceList), o = c(() => n.queryParams), l = (e) => n.setProvince(e), u = (e) => n.setSource(e), m = () => {
			n.clearProvSourceFilters();
		};
		return (e, n) => {
			let a = C("truncate"), c = C("tippy");
			return b(), d("div", L, [f("div", R, [D((b(), d("select", {
				class: "border-b border-b-gray-600 w-full h-full py-0 cursor-pointer",
				value: o.value.province,
				"aria-label": T(t)("geosearch.filters.province"),
				onChange: n[0] ||= (e) => l(e.target.value)
			}, [D((b(), d("option", B, [p(w(T(t)("geosearch.filters.province")), 1)])), [[a]]), (b(!0), d(s, null, x(r.value, (e) => D((b(), d("option", {
				key: e.code,
				value: e.code
			}, [p(w(e.name), 1)], 8, V)), [[a]])), 128))], 40, z)), [[a]])]), f("div", H, [D((b(), d("select", {
				class: "border-b border-b-gray-600 w-full h-full py-0 cursor-pointer max-w-150",
				value: o.value.source,
				"aria-label": T(t)("geosearch.filters.source"),
				onChange: n[1] ||= (e) => u(e.target.value)
			}, [f("option", W, w(T(t)("geosearch.filters.source")), 1), (b(!0), d(s, null, x(i.value, (e) => D((b(), d("option", {
				key: e.code,
				value: e.code
			}, [p(w(e.name), 1)], 8, G)), [[a]])), 128))], 40, U)), [[a]]), D((b(), d("button", {
				type: "button",
				class: "text-gray-500 w-1/8 h-24 pl-8 pr-16 sm:pr-8 hover:text-black disabled:cursor-default disabled:text-gray-400",
				disabled: o.value.source === ".." && o.value.province === "..",
				onClick: m,
				content: T(t)("geosearch.filters.clear"),
				"aria-label": T(t)("geosearch.filters.clear")
			}, [...n[2] ||= [f("div", { class: "rv-geosearch-icon" }, [f("svg", {
				class: "fill-current w-18 h-18",
				viewBox: "0 0 23 21"
			}, [f("path", { d: "M 14.7574,20.8284L 17.6036,17.9822L 14.7574,15.1716L 16.1716,13.7574L 19.0178,16.568L 21.8284,13.7574L 23.2426,15.1716L 20.432,17.9822L 23.2426,20.8284L 21.8284,22.2426L 19.0178,19.3964L 16.1716,22.2426L 14.7574,20.8284 Z M 2,2L 19.9888,2.00001L 20,2.00001L 20,2.01122L 20,3.99999L 19.9207,3.99999L 13,10.9207L 13,22.909L 8.99999,18.909L 8.99999,10.906L 2.09405,3.99999L 2,3.99999L 2,2 Z " })])], -1)]], 8, K)), [[c, { placement: "bottom" }]])])]);
		};
	}
}), J = { class: "rv-geosearch-bottom-filters" }, Y = { class: "bg-white" }, X = { class: "ml-8 cursor-pointer font-normal" }, Z = ["checked"], Q = /* @__PURE__ */ h({
	__name: "bottom-filters",
	setup(e) {
		let { t } = j(), r = g("iApi"), i = a(), o = c(() => i.filterByExtent), s = A((e) => {
			o.value && l(e).then((e) => {
				i.setMapExtent(e);
			});
		}, 300), l = async (e) => e.sr.wkid === 4326 ? e : r.geo.proj.projectGeometry(4326, e), u = (e) => {
			i.setMapExtentCheckbox(e), e && l(r.geo.map.getExtent()).then((e) => {
				i.setMapExtent(e);
			});
		};
		return y(() => {
			r.event.on(n.MAP_EXTENTCHANGE, s, "geosearch_map_extent");
		}), v(() => {
			r.event.off("geosearch_map_extent");
		}), (e, n) => (b(), d("div", J, [f("div", Y, [f("label", X, [f("input", {
			type: "checkbox",
			class: "border-2 mx-8 border-gray-600 cursor-pointer",
			checked: o.value,
			onChange: n[0] ||= (e) => u(e.target.checked),
			onKeypress: n[1] ||= O(k(() => {}, ["prevent"]), ["enter"])
		}, null, 40, Z), p(w(T(t)("geosearch.visible")), 1)])])]));
	}
}), ne = {}, re = { class: "w-full h-6 relative overflow-hidden rounded-full indeterminate mb-14" }, ie = {
	class: "h-full progressbar bg-blue-800 rounded-full top-0",
	"aria-valuemin": "0",
	"aria-valuemax": "100"
}, ae = { class: "flex items-center h-full" };
function oe(e, t) {
	return b(), d("div", re, [f("div", ie, [f("span", ae, [S(e.$slots, "default", {}, void 0, !0)])])]);
}
var se = /*#__PURE__*/ o(ne, [["render", oe], ["__scopeId", "data-v-191f2b29"]]), ce = { class: "flex flex-col h-full" }, le = {
	key: 1,
	class: "text-red-900 text-xs px-8 mb-10"
}, ue = {
	key: 2,
	class: "px-8 mb-10 py-8 flex-grow text-wrap border-y border-gray-600 overflow-y-auto"
}, de = { class: "relative h-48" }, fe = { class: "font-bold text-blue-600" }, pe = {
	key: 3,
	class: "rv-results-list flex-grow mb-5 border-t border-b border-gray-600 overflow-y-auto"
}, $ = ["onClick"], me = { class: "rv-result-description px-8" }, he = { class: "flex-1 text-left truncate font-bold leading-tight" }, ge = { class: "flex justify-between" }, _e = ["innerHTML"], ve = { class: "text-gray-600 text-sm" }, ye = { class: "text-gray-600 text-sm" }, be = {
	key: 1,
	class: "text-sm"
}, xe = {
	key: 0,
	class: "flex justify-between"
}, Se = { class: "text-xs font-normal" }, Ce = {
	key: 1,
	class: "text-xs font-normal truncate"
}, we = /* @__PURE__ */ h({
	__name: "geosearch-screen",
	props: { panel: { type: Object } },
	setup(r) {
		let { t: o } = j(), h = g("iApi"), _ = a(), v = c(() => t(_.searchVal)), y = c(() => _.filteredResults), S = c(() => _.loadingResults), O = c(() => _.failedService), k = async (t) => {
			let r = new i("zoomies", [[
				[t.bbox[0], t.bbox[1]],
				[t.bbox[0], t.bbox[3]],
				[t.bbox[2], t.bbox[3]],
				[t.bbox[2], t.bbox[1]],
				[t.bbox[0], t.bbox[1]]
			]], e.latLongSR(), !0), a = h.geo.map.zoomMapTo(r);
			h.event.emit(n.GEOSEARCH_ZOOM, {
				zoomPromise: a,
				searchItem: te(t)
			});
		}, A = (e) => e.name.replace(RegExp(`${_.searchRegex}`, "gi"), (e) => "<span class=\"font-bold text-blue-600\">" + e + "</span>"), M = (e) => [e.minorLoc, e.majorLoc].filter((e) => e).join(", "), N = (e) => _.sourceKeyToName(e.source);
		return (e, t) => {
			let n = ee("panel-screen"), i = C("truncate"), a = C("focus-item"), c = C("focus-list");
			return b(), l(n, { panel: r.panel }, {
				header: E(() => [p(w(T(o)("geosearch.title")), 1)]),
				content: E(() => [f("div", ce, [
					m(I),
					m(q),
					S.value ? (b(), l(se, {
						key: 0,
						class: "flex-none"
					})) : u("", !0),
					O.value && !S.value ? (b(), d("div", le, w(T(o)("geosearch.serviceError")), 1)) : u("", !0),
					v.value && y.value.length === 0 && !S.value ? (b(), d("div", ue, [f("span", de, [p(w(T(o)("geosearch.noResults")), 1), f("span", fe, "\"" + w(v.value) + "\"", 1)])])) : u("", !0),
					y.value.length > 0 ? D((b(), d("ul", pe, [(b(!0), d(s, null, x(y.value, (e, n) => (b(), d("li", {
						class: "relative h-68",
						key: n
					}, [D((b(), d("button", {
						type: "button",
						class: "absolute inset-0 h-full w-full hover:bg-gray-300 default-focus-style",
						onClick: (t) => k(e),
						style: { "border-bottom": "1px solid lightgray" },
						"truncate-trigger": ""
					}, [f("div", me, [D((b(), d("div", he, [
						f("div", ge, [f("span", {
							innerHTML: A(e),
							class: "truncate"
						}, null, 8, _e), e.province ? (b(), d(s, { key: 0 }, [t[0] ||= f("span", { class: "hidden" }, w("; "), -1), f("span", ve, " \xA0" + w(e.province.code), 1)], 64)) : u("", !0)]),
						f("div", null, [e.minorLoc ? (b(), d(s, { key: 0 }, [t[1] ||= f("span", { class: "hidden" }, w("; "), -1), f("span", ye, w(M(e)), 1)], 64)) : (b(), d("span", be, "\xA0"))]),
						e.category || e.source ? (b(), d("div", xe, [
							t[4] ||= f("span", { class: "hidden" }, w("; "), -1),
							f("span", Se, w(e.category || " "), 1),
							e.category && e.source ? (b(), d(s, { key: 0 }, [t[2] ||= f("span", { class: "hidden" }, w("; "), -1), t[3] ||= f("span", { class: "text-xs" }, "\xA0", -1)], 64)) : u("", !0),
							e.source ? (b(), d("span", Ce, w(N(e)), 1)) : u("", !0)
						])) : u("", !0)
					])), [[i, {
						externalTrigger: !0,
						options: { placement: "top-start" }
					}]])])], 8, $)), [[a, "show-truncate"]])]))), 128))])), [[c]]) : u("", !0),
					m(Q, { class: "mt-auto" })
				])]),
				_: 1
			}, 8, ["panel"]);
		};
	}
});
export { we as default };
