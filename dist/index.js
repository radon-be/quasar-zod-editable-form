//#region src/index.ts
function e(e) {
	e.extendQuasarConf((e) => {
		e.boot?.push("~@radon-be/quasar-app-extension-zod-form/dist/boot/register.js");
	});
}
//#endregion
export { e as default };

//# sourceMappingURL=index.js.map