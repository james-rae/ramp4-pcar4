import { $ as e, A as t, G as n, M as r, j as i, k as a, s as o, x as s } from "./main-AxdPlFQ_.js";
import { createBlock as c, createElementVNode as l, defineComponent as u, inject as d, markRaw as f, openBlock as p, resolveComponent as m, unref as h, withCtx as g } from "vue";
import { useI18n as _ } from "vue-i18n";
// src/fixtures/geosearch/api/geosearch.ts
var v = class extends o {
	async isolatedSearch(n, o = {}) {
		let s = this.$iApi, c = t(n), l = o.extent;
		o.onMap && (l = s.geo.map.getExtent()), l && (l.sr.isEqual(e.latLongSR()) || (l = await s.geo.proj.projectExtent(e.latLongSR(), l)));
		let u = { extent: l }, d = await r(c, a(this.$vApp.$pinia), o.sources);
		return {
			results: i(u, d.results),
			serverFailed: d.serverFailed
		};
	}
}, y = /* @__PURE__ */ u({
	__name: "nav-button",
	setup(e) {
		let { t } = _(), n = d("iApi"), r = () => {
			n.panel.toggle("geosearch");
		};
		return (e, n) => {
			let i = m("mapnav-button");
			return p(), c(i, {
				onClickFunction: r,
				tooltip: h(t)("geosearch.title")
			}, {
				default: g(() => [...n[0] ||= [l("svg", {
					class: "fill-current w-32 h-20",
					xmlns: "http://www.w3.org/2000/svg",
					viewBox: "0 0 24 24"
				}, [l("path", { d: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" }), l("path", {
					d: "M0 0h24v24H0z",
					fill: "none"
				})], -1)]]),
				_: 1
			}, 8, ["tooltip"]);
		};
	}
}), b = {
	en: {
		"geosearch.title": "Geolocation Search",
		"geosearch.noResults": "No results to show for ",
		"geosearch.searchText": "Search for a location...",
		"geosearch.visible": "Visible on map",
		"geosearch.filters.province": "Province",
		"geosearch.filters.category": "Type",
		"geosearch.filters.source": "Source",
		"geosearch.filters.clear": "Clear filters",
		"geosearch.serviceError": "No response from service",
		"geosearch.badChars": "The character(s) {chars} are not supported and will be ignored"
	},
	fr: {
		"geosearch.title": "Recherche géolocalisée",
		"geosearch.noResults": "Aucun résultat à afficher pour ",
		"geosearch.searchText": "Rechercher un emplacement...",
		"geosearch.visible": "Visible sur la carte",
		"geosearch.filters.province": "Province",
		"geosearch.filters.category": "Type",
		"geosearch.filters.source": "Source",
		"geosearch.filters.clear": "Effacer les filtres",
		"geosearch.serviceError": "Pas de réponse de la service",
		"geosearch.badChars": "Les caractères {chars} ne sont pas pris en charge et seront ignorés"
	}
}, x = class extends v {
	async added() {
		a(this.$vApp.$pinia).initService(this.$iApi.language, this.config), this.$iApi.component("geosearch-nav-button", y), this.$iApi.panel.register({
			id: "geosearch",
			config: {
				screens: { "geosearch-component": () => f(import("./geosearch-screen-DU8SKGwC.js")) },
				style: { width: "425px" },
				button: {
					tooltip: "geosearch.title",
					icon: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z\" /><path d=\"M0 0h24v24H0z\" fill=\"none\" /></svg>"
				},
				alertName: "geosearch.title"
			}
		}, { i18n: { messages: b } }), this.handlePanelTeleports(["geosearch"]);
	}
	removed() {
		this.$iApi.fixture.exists("appbar") && n(this.$vApp.$pinia).removeButton("geosearch"), this.$iApi.fixture.exists("mapnav") && s(this.$vApp.$pinia).removeItem("geosearch"), a(this.$vApp.$pinia).$reset(), this.$iApi.panel.remove("geosearch");
	}
};
export { x as default };
