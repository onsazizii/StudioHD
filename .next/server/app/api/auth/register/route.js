"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(() => {
var exports = {};
exports.id = "app/api/auth/register/route";
exports.ids = ["app/api/auth/register/route"];
exports.modules = {

/***/ "@prisma/client":
/*!*********************************!*\
  !*** external "@prisma/client" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("@prisma/client");

/***/ }),

/***/ "../../client/components/action-async-storage.external":
/*!*******************************************************************************!*\
  !*** external "next/dist/client/components/action-async-storage.external.js" ***!
  \*******************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/action-async-storage.external.js");

/***/ }),

/***/ "../../client/components/request-async-storage.external":
/*!********************************************************************************!*\
  !*** external "next/dist/client/components/request-async-storage.external.js" ***!
  \********************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/request-async-storage.external.js");

/***/ }),

/***/ "../../client/components/static-generation-async-storage.external":
/*!******************************************************************************************!*\
  !*** external "next/dist/client/components/static-generation-async-storage.external.js" ***!
  \******************************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/static-generation-async-storage.external.js");

/***/ }),

/***/ "next/dist/compiled/next-server/app-page.runtime.dev.js":
/*!*************************************************************************!*\
  !*** external "next/dist/compiled/next-server/app-page.runtime.dev.js" ***!
  \*************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/compiled/next-server/app-page.runtime.dev.js");

/***/ }),

/***/ "next/dist/compiled/next-server/app-route.runtime.dev.js":
/*!**************************************************************************!*\
  !*** external "next/dist/compiled/next-server/app-route.runtime.dev.js" ***!
  \**************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/compiled/next-server/app-route.runtime.dev.js");

/***/ }),

/***/ "crypto":
/*!*************************!*\
  !*** external "crypto" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("crypto");

/***/ }),

/***/ "node:buffer":
/*!******************************!*\
  !*** external "node:buffer" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("node:buffer");

/***/ }),

/***/ "node:crypto":
/*!******************************!*\
  !*** external "node:crypto" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("node:crypto");

/***/ }),

/***/ "node:util":
/*!****************************!*\
  !*** external "node:util" ***!
  \****************************/
/***/ ((module) => {

module.exports = require("node:util");

/***/ }),

/***/ "(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2Fregister%2Froute&page=%2Fapi%2Fauth%2Fregister%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2Fregister%2Froute.js&appDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!":
/*!*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2Fregister%2Froute&page=%2Fapi%2Fauth%2Fregister%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2Fregister%2Froute.js&appDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D! ***!
  \*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   originalPathname: () => (/* binding */ originalPathname),\n/* harmony export */   patchFetch: () => (/* binding */ patchFetch),\n/* harmony export */   requestAsyncStorage: () => (/* binding */ requestAsyncStorage),\n/* harmony export */   routeModule: () => (/* binding */ routeModule),\n/* harmony export */   serverHooks: () => (/* binding */ serverHooks),\n/* harmony export */   staticGenerationAsyncStorage: () => (/* binding */ staticGenerationAsyncStorage)\n/* harmony export */ });\n/* harmony import */ var next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next/dist/server/future/route-modules/app-route/module.compiled */ \"(rsc)/./node_modules/next/dist/server/future/route-modules/app-route/module.compiled.js\");\n/* harmony import */ var next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var next_dist_server_future_route_kind__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! next/dist/server/future/route-kind */ \"(rsc)/./node_modules/next/dist/server/future/route-kind.js\");\n/* harmony import */ var next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! next/dist/server/lib/patch-fetch */ \"(rsc)/./node_modules/next/dist/server/lib/patch-fetch.js\");\n/* harmony import */ var next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__);\n/* harmony import */ var C_Users_User_Desktop_nextjs_studiohd_studiohd_app_api_auth_register_route_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./app/api/auth/register/route.js */ \"(rsc)/./app/api/auth/register/route.js\");\n\n\n\n\n// We inject the nextConfigOutput here so that we can use them in the route\n// module.\nconst nextConfigOutput = \"\"\nconst routeModule = new next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__.AppRouteRouteModule({\n    definition: {\n        kind: next_dist_server_future_route_kind__WEBPACK_IMPORTED_MODULE_1__.RouteKind.APP_ROUTE,\n        page: \"/api/auth/register/route\",\n        pathname: \"/api/auth/register\",\n        filename: \"route\",\n        bundlePath: \"app/api/auth/register/route\"\n    },\n    resolvedPagePath: \"C:\\\\Users\\\\User\\\\Desktop\\\\nextjs\\\\studiohd\\\\studiohd\\\\app\\\\api\\\\auth\\\\register\\\\route.js\",\n    nextConfigOutput,\n    userland: C_Users_User_Desktop_nextjs_studiohd_studiohd_app_api_auth_register_route_js__WEBPACK_IMPORTED_MODULE_3__\n});\n// Pull out the exports that we need to expose from the module. This should\n// be eliminated when we've moved the other routes to the new format. These\n// are used to hook into the route.\nconst { requestAsyncStorage, staticGenerationAsyncStorage, serverHooks } = routeModule;\nconst originalPathname = \"/api/auth/register/route\";\nfunction patchFetch() {\n    return (0,next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__.patchFetch)({\n        serverHooks,\n        staticGenerationAsyncStorage\n    });\n}\n\n\n//# sourceMappingURL=app-route.js.map//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9ub2RlX21vZHVsZXMvbmV4dC9kaXN0L2J1aWxkL3dlYnBhY2svbG9hZGVycy9uZXh0LWFwcC1sb2FkZXIuanM/bmFtZT1hcHAlMkZhcGklMkZhdXRoJTJGcmVnaXN0ZXIlMkZyb3V0ZSZwYWdlPSUyRmFwaSUyRmF1dGglMkZyZWdpc3RlciUyRnJvdXRlJmFwcFBhdGhzPSZwYWdlUGF0aD1wcml2YXRlLW5leHQtYXBwLWRpciUyRmFwaSUyRmF1dGglMkZyZWdpc3RlciUyRnJvdXRlLmpzJmFwcERpcj1DJTNBJTVDVXNlcnMlNUNVc2VyJTVDRGVza3RvcCU1Q25leHRqcyU1Q3N0dWRpb2hkJTVDc3R1ZGlvaGQlNUNhcHAmcGFnZUV4dGVuc2lvbnM9dHN4JnBhZ2VFeHRlbnNpb25zPXRzJnBhZ2VFeHRlbnNpb25zPWpzeCZwYWdlRXh0ZW5zaW9ucz1qcyZyb290RGlyPUMlM0ElNUNVc2VycyU1Q1VzZXIlNUNEZXNrdG9wJTVDbmV4dGpzJTVDc3R1ZGlvaGQlNUNzdHVkaW9oZCZpc0Rldj10cnVlJnRzY29uZmlnUGF0aD10c2NvbmZpZy5qc29uJmJhc2VQYXRoPSZhc3NldFByZWZpeD0mbmV4dENvbmZpZ091dHB1dD0mcHJlZmVycmVkUmVnaW9uPSZtaWRkbGV3YXJlQ29uZmlnPWUzMCUzRCEiLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7O0FBQXNHO0FBQ3ZDO0FBQ2M7QUFDd0M7QUFDckg7QUFDQTtBQUNBO0FBQ0Esd0JBQXdCLGdIQUFtQjtBQUMzQztBQUNBLGNBQWMseUVBQVM7QUFDdkI7QUFDQTtBQUNBO0FBQ0E7QUFDQSxLQUFLO0FBQ0w7QUFDQTtBQUNBLFlBQVk7QUFDWixDQUFDO0FBQ0Q7QUFDQTtBQUNBO0FBQ0EsUUFBUSxpRUFBaUU7QUFDekU7QUFDQTtBQUNBLFdBQVcsNEVBQVc7QUFDdEI7QUFDQTtBQUNBLEtBQUs7QUFDTDtBQUN1SDs7QUFFdkgiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9zdHVkaW9oZC8/MTcwZSJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBBcHBSb3V0ZVJvdXRlTW9kdWxlIH0gZnJvbSBcIm5leHQvZGlzdC9zZXJ2ZXIvZnV0dXJlL3JvdXRlLW1vZHVsZXMvYXBwLXJvdXRlL21vZHVsZS5jb21waWxlZFwiO1xuaW1wb3J0IHsgUm91dGVLaW5kIH0gZnJvbSBcIm5leHQvZGlzdC9zZXJ2ZXIvZnV0dXJlL3JvdXRlLWtpbmRcIjtcbmltcG9ydCB7IHBhdGNoRmV0Y2ggYXMgX3BhdGNoRmV0Y2ggfSBmcm9tIFwibmV4dC9kaXN0L3NlcnZlci9saWIvcGF0Y2gtZmV0Y2hcIjtcbmltcG9ydCAqIGFzIHVzZXJsYW5kIGZyb20gXCJDOlxcXFxVc2Vyc1xcXFxVc2VyXFxcXERlc2t0b3BcXFxcbmV4dGpzXFxcXHN0dWRpb2hkXFxcXHN0dWRpb2hkXFxcXGFwcFxcXFxhcGlcXFxcYXV0aFxcXFxyZWdpc3RlclxcXFxyb3V0ZS5qc1wiO1xuLy8gV2UgaW5qZWN0IHRoZSBuZXh0Q29uZmlnT3V0cHV0IGhlcmUgc28gdGhhdCB3ZSBjYW4gdXNlIHRoZW0gaW4gdGhlIHJvdXRlXG4vLyBtb2R1bGUuXG5jb25zdCBuZXh0Q29uZmlnT3V0cHV0ID0gXCJcIlxuY29uc3Qgcm91dGVNb2R1bGUgPSBuZXcgQXBwUm91dGVSb3V0ZU1vZHVsZSh7XG4gICAgZGVmaW5pdGlvbjoge1xuICAgICAgICBraW5kOiBSb3V0ZUtpbmQuQVBQX1JPVVRFLFxuICAgICAgICBwYWdlOiBcIi9hcGkvYXV0aC9yZWdpc3Rlci9yb3V0ZVwiLFxuICAgICAgICBwYXRobmFtZTogXCIvYXBpL2F1dGgvcmVnaXN0ZXJcIixcbiAgICAgICAgZmlsZW5hbWU6IFwicm91dGVcIixcbiAgICAgICAgYnVuZGxlUGF0aDogXCJhcHAvYXBpL2F1dGgvcmVnaXN0ZXIvcm91dGVcIlxuICAgIH0sXG4gICAgcmVzb2x2ZWRQYWdlUGF0aDogXCJDOlxcXFxVc2Vyc1xcXFxVc2VyXFxcXERlc2t0b3BcXFxcbmV4dGpzXFxcXHN0dWRpb2hkXFxcXHN0dWRpb2hkXFxcXGFwcFxcXFxhcGlcXFxcYXV0aFxcXFxyZWdpc3RlclxcXFxyb3V0ZS5qc1wiLFxuICAgIG5leHRDb25maWdPdXRwdXQsXG4gICAgdXNlcmxhbmRcbn0pO1xuLy8gUHVsbCBvdXQgdGhlIGV4cG9ydHMgdGhhdCB3ZSBuZWVkIHRvIGV4cG9zZSBmcm9tIHRoZSBtb2R1bGUuIFRoaXMgc2hvdWxkXG4vLyBiZSBlbGltaW5hdGVkIHdoZW4gd2UndmUgbW92ZWQgdGhlIG90aGVyIHJvdXRlcyB0byB0aGUgbmV3IGZvcm1hdC4gVGhlc2Vcbi8vIGFyZSB1c2VkIHRvIGhvb2sgaW50byB0aGUgcm91dGUuXG5jb25zdCB7IHJlcXVlc3RBc3luY1N0b3JhZ2UsIHN0YXRpY0dlbmVyYXRpb25Bc3luY1N0b3JhZ2UsIHNlcnZlckhvb2tzIH0gPSByb3V0ZU1vZHVsZTtcbmNvbnN0IG9yaWdpbmFsUGF0aG5hbWUgPSBcIi9hcGkvYXV0aC9yZWdpc3Rlci9yb3V0ZVwiO1xuZnVuY3Rpb24gcGF0Y2hGZXRjaCgpIHtcbiAgICByZXR1cm4gX3BhdGNoRmV0Y2goe1xuICAgICAgICBzZXJ2ZXJIb29rcyxcbiAgICAgICAgc3RhdGljR2VuZXJhdGlvbkFzeW5jU3RvcmFnZVxuICAgIH0pO1xufVxuZXhwb3J0IHsgcm91dGVNb2R1bGUsIHJlcXVlc3RBc3luY1N0b3JhZ2UsIHN0YXRpY0dlbmVyYXRpb25Bc3luY1N0b3JhZ2UsIHNlcnZlckhvb2tzLCBvcmlnaW5hbFBhdGhuYW1lLCBwYXRjaEZldGNoLCAgfTtcblxuLy8jIHNvdXJjZU1hcHBpbmdVUkw9YXBwLXJvdXRlLmpzLm1hcCJdLCJuYW1lcyI6W10sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2Fregister%2Froute&page=%2Fapi%2Fauth%2Fregister%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2Fregister%2Froute.js&appDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!\n");

/***/ }),

/***/ "(rsc)/./app/api/auth/register/route.js":
/*!****************************************!*\
  !*** ./app/api/auth/register/route.js ***!
  \****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   POST: () => (/* binding */ POST)\n/* harmony export */ });\n/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! bcryptjs */ \"(rsc)/./node_modules/bcryptjs/index.js\");\n/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(bcryptjs__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var _lib_db__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/lib/db */ \"(rsc)/./lib/db.js\");\n/* harmony import */ var _lib_auth__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/lib/auth */ \"(rsc)/./lib/auth.js\");\n\n\n\nasync function POST(req) {\n    let input;\n    try {\n        input = await req.json();\n    } catch  {\n        return (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n            error: \"A valid JSON request is required.\"\n        }, 400);\n    }\n    if (!input || typeof input !== \"object\" || Array.isArray(input)) return (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n        error: \"Registration details are required.\"\n    }, 400);\n    const { nom, prenom, email: submittedEmail, motDePasse, telephone } = input;\n    const email = typeof submittedEmail === \"string\" ? submittedEmail.trim().toLowerCase() : \"\";\n    if (!nom || !prenom || !email || !motDePasse) return (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n        error: \"Missing fields\"\n    }, 400);\n    let user;\n    try {\n        await (0,_lib_db__WEBPACK_IMPORTED_MODULE_1__.connectDB)();\n        if (await _lib_db__WEBPACK_IMPORTED_MODULE_1__.prisma.user.findUnique({\n            where: {\n                email\n            }\n        })) return (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n            error: \"Email already used\"\n        }, 409);\n        user = await _lib_db__WEBPACK_IMPORTED_MODULE_1__.prisma.user.create({\n            data: {\n                nom,\n                prenom,\n                email,\n                telephone,\n                motDePasse: await bcryptjs__WEBPACK_IMPORTED_MODULE_0___default().hash(motDePasse, 10)\n            }\n        });\n    } catch (error) {\n        if (error?.code === \"P2002\") return (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n            error: \"Email already used\"\n        }, 409);\n        if (/P1000|AuthenticationFailed|SCRAM failure/i.test(error?.message || \"\")) {\n            console.error(\"Registration failed because MongoDB authentication was rejected.\");\n            return (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n                error: \"Database authentication failed. Check the MongoDB username, password, and Atlas IP access list.\"\n            }, 503);\n        }\n        throw error;\n    }\n    const res = (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.json)({\n        id: user.id,\n        role: user.role\n    }, 201, true);\n    res.headers.append(\"Set-Cookie\", `token=${await (0,_lib_auth__WEBPACK_IMPORTED_MODULE_2__.signToken)(user)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);\n    return res;\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9hcHAvYXBpL2F1dGgvcmVnaXN0ZXIvcm91dGUuanMiLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7QUFBOEI7QUFDZTtBQUNBO0FBQ3RDLGVBQWVLLEtBQUtDLEdBQUc7SUFDNUIsSUFBSUM7SUFDSixJQUFJO1FBQ0ZBLFFBQVEsTUFBTUQsSUFBSUYsSUFBSTtJQUN4QixFQUFFLE9BQU07UUFDTixPQUFPQSwrQ0FBSUEsQ0FBQztZQUFFSSxPQUFPO1FBQW9DLEdBQUc7SUFDOUQ7SUFDQSxJQUFJLENBQUNELFNBQVMsT0FBT0EsVUFBVSxZQUFZRSxNQUFNQyxPQUFPLENBQUNILFFBQVEsT0FBT0gsK0NBQUlBLENBQUM7UUFBRUksT0FBTztJQUFxQyxHQUFHO0lBRTlILE1BQU0sRUFBRUcsR0FBRyxFQUFFQyxNQUFNLEVBQUVDLE9BQU9DLGNBQWMsRUFBRUMsVUFBVSxFQUFFQyxTQUFTLEVBQUUsR0FBR1Q7SUFDdEUsTUFBTU0sUUFBUSxPQUFPQyxtQkFBbUIsV0FBV0EsZUFBZUcsSUFBSSxHQUFHQyxXQUFXLEtBQUs7SUFDekYsSUFBSSxDQUFDUCxPQUFPLENBQUNDLFVBQVUsQ0FBQ0MsU0FBUyxDQUFDRSxZQUFZLE9BQU9YLCtDQUFJQSxDQUFDO1FBQUVJLE9BQU87SUFBaUIsR0FBRztJQUV2RixJQUFJVztJQUNKLElBQUk7UUFDRixNQUFNbEIsa0RBQVNBO1FBQ2YsSUFBSSxNQUFNQywyQ0FBTUEsQ0FBQ2lCLElBQUksQ0FBQ0MsVUFBVSxDQUFDO1lBQUVDLE9BQU87Z0JBQUVSO1lBQU07UUFBRSxJQUFJLE9BQU9ULCtDQUFJQSxDQUFDO1lBQUVJLE9BQU87UUFBcUIsR0FBRztRQUNyR1csT0FBTyxNQUFNakIsMkNBQU1BLENBQUNpQixJQUFJLENBQUNHLE1BQU0sQ0FBQztZQUFFQyxNQUFNO2dCQUFFWjtnQkFBS0M7Z0JBQVFDO2dCQUFPRztnQkFBV0QsWUFBWSxNQUFNZixvREFBVyxDQUFDZSxZQUFZO1lBQUk7UUFBRTtJQUMzSCxFQUFFLE9BQU9QLE9BQU87UUFDZCxJQUFJQSxPQUFPaUIsU0FBUyxTQUFTLE9BQU9yQiwrQ0FBSUEsQ0FBQztZQUFFSSxPQUFPO1FBQXFCLEdBQUc7UUFDMUUsSUFBSSw0Q0FBNENrQixJQUFJLENBQUNsQixPQUFPbUIsV0FBVyxLQUFLO1lBQzFFQyxRQUFRcEIsS0FBSyxDQUFDO1lBQ2QsT0FBT0osK0NBQUlBLENBQUM7Z0JBQUVJLE9BQU87WUFBa0csR0FBRztRQUM1SDtRQUNBLE1BQU1BO0lBQ1I7SUFFQSxNQUFNcUIsTUFBTXpCLCtDQUFJQSxDQUFDO1FBQUUwQixJQUFJWCxLQUFLVyxFQUFFO1FBQUVDLE1BQU1aLEtBQUtZLElBQUk7SUFBQyxHQUFHLEtBQUs7SUFDeERGLElBQUlHLE9BQU8sQ0FBQ0MsTUFBTSxDQUFDLGNBQWMsQ0FBQyxNQUFNLEVBQUUsTUFBTTlCLG9EQUFTQSxDQUFDZ0IsTUFBTSxnREFBZ0QsQ0FBQztJQUNqSCxPQUFPVTtBQUNUIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vc3R1ZGlvaGQvLi9hcHAvYXBpL2F1dGgvcmVnaXN0ZXIvcm91dGUuanM/MjM5ZiJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgYmNyeXB0IGZyb20gXCJiY3J5cHRqc1wiO1xuaW1wb3J0IHsgY29ubmVjdERCLCBwcmlzbWEgfSBmcm9tIFwiQC9saWIvZGJcIjtcbmltcG9ydCB7IHNpZ25Ub2tlbiwganNvbiB9IGZyb20gXCJAL2xpYi9hdXRoXCI7XG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gUE9TVChyZXEpIHtcbiAgbGV0IGlucHV0O1xuICB0cnkge1xuICAgIGlucHV0ID0gYXdhaXQgcmVxLmpzb24oKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGpzb24oeyBlcnJvcjogXCJBIHZhbGlkIEpTT04gcmVxdWVzdCBpcyByZXF1aXJlZC5cIiB9LCA0MDApO1xuICB9XG4gIGlmICghaW5wdXQgfHwgdHlwZW9mIGlucHV0ICE9PSBcIm9iamVjdFwiIHx8IEFycmF5LmlzQXJyYXkoaW5wdXQpKSByZXR1cm4ganNvbih7IGVycm9yOiBcIlJlZ2lzdHJhdGlvbiBkZXRhaWxzIGFyZSByZXF1aXJlZC5cIiB9LCA0MDApO1xuXG4gIGNvbnN0IHsgbm9tLCBwcmVub20sIGVtYWlsOiBzdWJtaXR0ZWRFbWFpbCwgbW90RGVQYXNzZSwgdGVsZXBob25lIH0gPSBpbnB1dDtcbiAgY29uc3QgZW1haWwgPSB0eXBlb2Ygc3VibWl0dGVkRW1haWwgPT09IFwic3RyaW5nXCIgPyBzdWJtaXR0ZWRFbWFpbC50cmltKCkudG9Mb3dlckNhc2UoKSA6IFwiXCI7XG4gIGlmICghbm9tIHx8ICFwcmVub20gfHwgIWVtYWlsIHx8ICFtb3REZVBhc3NlKSByZXR1cm4ganNvbih7IGVycm9yOiBcIk1pc3NpbmcgZmllbGRzXCIgfSwgNDAwKTtcblxuICBsZXQgdXNlcjtcbiAgdHJ5IHtcbiAgICBhd2FpdCBjb25uZWN0REIoKTtcbiAgICBpZiAoYXdhaXQgcHJpc21hLnVzZXIuZmluZFVuaXF1ZSh7IHdoZXJlOiB7IGVtYWlsIH0gfSkpIHJldHVybiBqc29uKHsgZXJyb3I6IFwiRW1haWwgYWxyZWFkeSB1c2VkXCIgfSwgNDA5KTtcbiAgICB1c2VyID0gYXdhaXQgcHJpc21hLnVzZXIuY3JlYXRlKHsgZGF0YTogeyBub20sIHByZW5vbSwgZW1haWwsIHRlbGVwaG9uZSwgbW90RGVQYXNzZTogYXdhaXQgYmNyeXB0Lmhhc2gobW90RGVQYXNzZSwgMTApIH0gfSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaWYgKGVycm9yPy5jb2RlID09PSBcIlAyMDAyXCIpIHJldHVybiBqc29uKHsgZXJyb3I6IFwiRW1haWwgYWxyZWFkeSB1c2VkXCIgfSwgNDA5KTtcbiAgICBpZiAoL1AxMDAwfEF1dGhlbnRpY2F0aW9uRmFpbGVkfFNDUkFNIGZhaWx1cmUvaS50ZXN0KGVycm9yPy5tZXNzYWdlIHx8IFwiXCIpKSB7XG4gICAgICBjb25zb2xlLmVycm9yKFwiUmVnaXN0cmF0aW9uIGZhaWxlZCBiZWNhdXNlIE1vbmdvREIgYXV0aGVudGljYXRpb24gd2FzIHJlamVjdGVkLlwiKTtcbiAgICAgIHJldHVybiBqc29uKHsgZXJyb3I6IFwiRGF0YWJhc2UgYXV0aGVudGljYXRpb24gZmFpbGVkLiBDaGVjayB0aGUgTW9uZ29EQiB1c2VybmFtZSwgcGFzc3dvcmQsIGFuZCBBdGxhcyBJUCBhY2Nlc3MgbGlzdC5cIiB9LCA1MDMpO1xuICAgIH1cbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxuXG4gIGNvbnN0IHJlcyA9IGpzb24oeyBpZDogdXNlci5pZCwgcm9sZTogdXNlci5yb2xlIH0sIDIwMSwgdHJ1ZSk7XG4gIHJlcy5oZWFkZXJzLmFwcGVuZChcIlNldC1Db29raWVcIiwgYHRva2VuPSR7YXdhaXQgc2lnblRva2VuKHVzZXIpfTsgSHR0cE9ubHk7IFBhdGg9LzsgTWF4LUFnZT02MDQ4MDA7IFNhbWVTaXRlPUxheGApO1xuICByZXR1cm4gcmVzO1xufVxuIl0sIm5hbWVzIjpbImJjcnlwdCIsImNvbm5lY3REQiIsInByaXNtYSIsInNpZ25Ub2tlbiIsImpzb24iLCJQT1NUIiwicmVxIiwiaW5wdXQiLCJlcnJvciIsIkFycmF5IiwiaXNBcnJheSIsIm5vbSIsInByZW5vbSIsImVtYWlsIiwic3VibWl0dGVkRW1haWwiLCJtb3REZVBhc3NlIiwidGVsZXBob25lIiwidHJpbSIsInRvTG93ZXJDYXNlIiwidXNlciIsImZpbmRVbmlxdWUiLCJ3aGVyZSIsImNyZWF0ZSIsImRhdGEiLCJoYXNoIiwiY29kZSIsInRlc3QiLCJtZXNzYWdlIiwiY29uc29sZSIsInJlcyIsImlkIiwicm9sZSIsImhlYWRlcnMiLCJhcHBlbmQiXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(rsc)/./app/api/auth/register/route.js\n");

/***/ }),

/***/ "(rsc)/./lib/auth.js":
/*!*********************!*\
  !*** ./lib/auth.js ***!
  \*********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   getSession: () => (/* binding */ getSession),\n/* harmony export */   json: () => (/* binding */ json),\n/* harmony export */   requireRole: () => (/* binding */ requireRole),\n/* harmony export */   signToken: () => (/* binding */ signToken)\n/* harmony export */ });\n/* harmony import */ var jose__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! jose */ \"(rsc)/./node_modules/jose/dist/node/esm/jwt/sign.js\");\n/* harmony import */ var jose__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! jose */ \"(rsc)/./node_modules/jose/dist/node/esm/jwt/verify.js\");\n/* harmony import */ var next_headers__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next/headers */ \"(rsc)/./node_modules/next/dist/api/headers.js\");\n\n\nconst key = ()=>new TextEncoder().encode(process.env.JWT_SECRET);\nasync function signToken(user) {\n    return new jose__WEBPACK_IMPORTED_MODULE_1__.SignJWT({\n        id: String(user.id || user._id),\n        role: user.role\n    }).setProtectedHeader({\n        alg: \"HS256\"\n    }).setExpirationTime(\"7d\").sign(key());\n}\nasync function getSession() {\n    const t = (0,next_headers__WEBPACK_IMPORTED_MODULE_0__.cookies)().get(\"token\")?.value;\n    if (!t) return null;\n    try {\n        return (await (0,jose__WEBPACK_IMPORTED_MODULE_2__.jwtVerify)(t, key())).payload;\n    } catch  {\n        return null;\n    }\n}\n// returns session or null if not allowed\nasync function requireRole(role) {\n    const s = await getSession();\n    if (!s || role && s.role !== role) return null;\n    return s;\n}\nfunction serializePrismaIds(value) {\n    if (Array.isArray(value)) return value.map(serializePrismaIds);\n    if (!value || typeof value !== \"object\" || value instanceof Date) return value;\n    return Object.fromEntries(Object.entries(value).map(([key, item])=>[\n            key === \"id\" ? \"_id\" : key,\n            serializePrismaIds(item)\n        ]));\n}\nconst json = (data, status = 200, preserveIds = false)=>Response.json(preserveIds ? data : serializePrismaIds(data), {\n        status\n    });\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9saWIvYXV0aC5qcyIsIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7O0FBQTBDO0FBQ0g7QUFDdkMsTUFBTUcsTUFBTSxJQUFNLElBQUlDLGNBQWNDLE1BQU0sQ0FBQ0MsUUFBUUMsR0FBRyxDQUFDQyxVQUFVO0FBQzFELGVBQWVDLFVBQVVDLElBQUk7SUFDbEMsT0FBTyxJQUFJVix5Q0FBT0EsQ0FBQztRQUFFVyxJQUFJQyxPQUFPRixLQUFLQyxFQUFFLElBQUlELEtBQUtHLEdBQUc7UUFBR0MsTUFBTUosS0FBS0ksSUFBSTtJQUFDLEdBQ25FQyxrQkFBa0IsQ0FBQztRQUFFQyxLQUFLO0lBQVEsR0FBR0MsaUJBQWlCLENBQUMsTUFBTUMsSUFBSSxDQUFDZjtBQUN2RTtBQUNPLGVBQWVnQjtJQUNwQixNQUFNQyxJQUFJbEIscURBQU9BLEdBQUdtQixHQUFHLENBQUMsVUFBVUM7SUFDbEMsSUFBSSxDQUFDRixHQUFHLE9BQU87SUFDZixJQUFJO1FBQUUsT0FBTyxDQUFDLE1BQU1uQiwrQ0FBU0EsQ0FBQ21CLEdBQUdqQixNQUFLLEVBQUdvQixPQUFPO0lBQUUsRUFBRSxPQUFNO1FBQUUsT0FBTztJQUFNO0FBQzNFO0FBQ0EseUNBQXlDO0FBQ2xDLGVBQWVDLFlBQVlWLElBQUk7SUFDcEMsTUFBTVcsSUFBSSxNQUFNTjtJQUNoQixJQUFJLENBQUNNLEtBQU1YLFFBQVFXLEVBQUVYLElBQUksS0FBS0EsTUFBTyxPQUFPO0lBQzVDLE9BQU9XO0FBQ1Q7QUFDQSxTQUFTQyxtQkFBbUJKLEtBQUs7SUFDL0IsSUFBSUssTUFBTUMsT0FBTyxDQUFDTixRQUFRLE9BQU9BLE1BQU1PLEdBQUcsQ0FBQ0g7SUFDM0MsSUFBSSxDQUFDSixTQUFTLE9BQU9BLFVBQVUsWUFBWUEsaUJBQWlCUSxNQUFNLE9BQU9SO0lBQ3pFLE9BQU9TLE9BQU9DLFdBQVcsQ0FBQ0QsT0FBT0UsT0FBTyxDQUFDWCxPQUFPTyxHQUFHLENBQUMsQ0FBQyxDQUFDMUIsS0FBSytCLEtBQUssR0FBSztZQUNuRS9CLFFBQVEsT0FBTyxRQUFRQTtZQUN2QnVCLG1CQUFtQlE7U0FDcEI7QUFDSDtBQUVPLE1BQU1DLE9BQU8sQ0FBQ0MsTUFBTUMsU0FBUyxHQUFHLEVBQUVDLGNBQWMsS0FBSyxHQUFLQyxTQUFTSixJQUFJLENBQzVFRyxjQUFjRixPQUFPVixtQkFBbUJVLE9BQ3hDO1FBQUVDO0lBQU8sR0FDVCIsInNvdXJjZXMiOlsid2VicGFjazovL3N0dWRpb2hkLy4vbGliL2F1dGguanM/Mjg3YiJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBTaWduSldULCBqd3RWZXJpZnkgfSBmcm9tIFwiam9zZVwiO1xuaW1wb3J0IHsgY29va2llcyB9IGZyb20gXCJuZXh0L2hlYWRlcnNcIjtcbmNvbnN0IGtleSA9ICgpID0+IG5ldyBUZXh0RW5jb2RlcigpLmVuY29kZShwcm9jZXNzLmVudi5KV1RfU0VDUkVUKTtcbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzaWduVG9rZW4odXNlcikge1xuICByZXR1cm4gbmV3IFNpZ25KV1QoeyBpZDogU3RyaW5nKHVzZXIuaWQgfHwgdXNlci5faWQpLCByb2xlOiB1c2VyLnJvbGUgfSlcbiAgICAuc2V0UHJvdGVjdGVkSGVhZGVyKHsgYWxnOiBcIkhTMjU2XCIgfSkuc2V0RXhwaXJhdGlvblRpbWUoXCI3ZFwiKS5zaWduKGtleSgpKTtcbn1cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBnZXRTZXNzaW9uKCkge1xuICBjb25zdCB0ID0gY29va2llcygpLmdldChcInRva2VuXCIpPy52YWx1ZTtcbiAgaWYgKCF0KSByZXR1cm4gbnVsbDtcbiAgdHJ5IHsgcmV0dXJuIChhd2FpdCBqd3RWZXJpZnkodCwga2V5KCkpKS5wYXlsb2FkOyB9IGNhdGNoIHsgcmV0dXJuIG51bGw7IH1cbn1cbi8vIHJldHVybnMgc2Vzc2lvbiBvciBudWxsIGlmIG5vdCBhbGxvd2VkXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVxdWlyZVJvbGUocm9sZSkge1xuICBjb25zdCBzID0gYXdhaXQgZ2V0U2Vzc2lvbigpO1xuICBpZiAoIXMgfHwgKHJvbGUgJiYgcy5yb2xlICE9PSByb2xlKSkgcmV0dXJuIG51bGw7XG4gIHJldHVybiBzO1xufVxuZnVuY3Rpb24gc2VyaWFsaXplUHJpc21hSWRzKHZhbHVlKSB7XG4gIGlmIChBcnJheS5pc0FycmF5KHZhbHVlKSkgcmV0dXJuIHZhbHVlLm1hcChzZXJpYWxpemVQcmlzbWFJZHMpO1xuICBpZiAoIXZhbHVlIHx8IHR5cGVvZiB2YWx1ZSAhPT0gXCJvYmplY3RcIiB8fCB2YWx1ZSBpbnN0YW5jZW9mIERhdGUpIHJldHVybiB2YWx1ZTtcbiAgcmV0dXJuIE9iamVjdC5mcm9tRW50cmllcyhPYmplY3QuZW50cmllcyh2YWx1ZSkubWFwKChba2V5LCBpdGVtXSkgPT4gW1xuICAgIGtleSA9PT0gXCJpZFwiID8gXCJfaWRcIiA6IGtleSxcbiAgICBzZXJpYWxpemVQcmlzbWFJZHMoaXRlbSksXG4gIF0pKTtcbn1cblxuZXhwb3J0IGNvbnN0IGpzb24gPSAoZGF0YSwgc3RhdHVzID0gMjAwLCBwcmVzZXJ2ZUlkcyA9IGZhbHNlKSA9PiBSZXNwb25zZS5qc29uKFxuICBwcmVzZXJ2ZUlkcyA/IGRhdGEgOiBzZXJpYWxpemVQcmlzbWFJZHMoZGF0YSksXG4gIHsgc3RhdHVzIH0sXG4pO1xuIl0sIm5hbWVzIjpbIlNpZ25KV1QiLCJqd3RWZXJpZnkiLCJjb29raWVzIiwia2V5IiwiVGV4dEVuY29kZXIiLCJlbmNvZGUiLCJwcm9jZXNzIiwiZW52IiwiSldUX1NFQ1JFVCIsInNpZ25Ub2tlbiIsInVzZXIiLCJpZCIsIlN0cmluZyIsIl9pZCIsInJvbGUiLCJzZXRQcm90ZWN0ZWRIZWFkZXIiLCJhbGciLCJzZXRFeHBpcmF0aW9uVGltZSIsInNpZ24iLCJnZXRTZXNzaW9uIiwidCIsImdldCIsInZhbHVlIiwicGF5bG9hZCIsInJlcXVpcmVSb2xlIiwicyIsInNlcmlhbGl6ZVByaXNtYUlkcyIsIkFycmF5IiwiaXNBcnJheSIsIm1hcCIsIkRhdGUiLCJPYmplY3QiLCJmcm9tRW50cmllcyIsImVudHJpZXMiLCJpdGVtIiwianNvbiIsImRhdGEiLCJzdGF0dXMiLCJwcmVzZXJ2ZUlkcyIsIlJlc3BvbnNlIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./lib/auth.js\n");

/***/ }),

/***/ "(rsc)/./lib/db.js":
/*!*******************!*\
  !*** ./lib/db.js ***!
  \*******************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   connectDB: () => (/* binding */ connectDB),\n/* harmony export */   prisma: () => (/* binding */ prisma)\n/* harmony export */ });\n/* harmony import */ var _prisma_client__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @prisma/client */ \"@prisma/client\");\n/* harmony import */ var _prisma_client__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_prisma_client__WEBPACK_IMPORTED_MODULE_0__);\n\nconst globalForPrisma = globalThis;\nconst prisma = globalForPrisma.prisma || new _prisma_client__WEBPACK_IMPORTED_MODULE_0__.PrismaClient();\nif (true) globalForPrisma.prisma = prisma;\nasync function connectDB() {\n    await prisma.$connect();\n    return prisma;\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9saWIvZGIuanMiLCJtYXBwaW5ncyI6Ijs7Ozs7OztBQUE4QztBQUU5QyxNQUFNQyxrQkFBa0JDO0FBQ2pCLE1BQU1DLFNBQVNGLGdCQUFnQkUsTUFBTSxJQUFJLElBQUlILHdEQUFZQSxHQUFHO0FBRW5FLElBQUlJLElBQXFDLEVBQUVILGdCQUFnQkUsTUFBTSxHQUFHQTtBQUU3RCxlQUFlRTtJQUNwQixNQUFNRixPQUFPRyxRQUFRO0lBQ3JCLE9BQU9IO0FBQ1QiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9zdHVkaW9oZC8uL2xpYi9kYi5qcz8zZGM5Il0sInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IFByaXNtYUNsaWVudCB9IGZyb20gXCJAcHJpc21hL2NsaWVudFwiO1xuXG5jb25zdCBnbG9iYWxGb3JQcmlzbWEgPSBnbG9iYWxUaGlzO1xuZXhwb3J0IGNvbnN0IHByaXNtYSA9IGdsb2JhbEZvclByaXNtYS5wcmlzbWEgfHwgbmV3IFByaXNtYUNsaWVudCgpO1xuXG5pZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgIT09IFwicHJvZHVjdGlvblwiKSBnbG9iYWxGb3JQcmlzbWEucHJpc21hID0gcHJpc21hO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gY29ubmVjdERCKCkge1xuICBhd2FpdCBwcmlzbWEuJGNvbm5lY3QoKTtcbiAgcmV0dXJuIHByaXNtYTtcbn1cbiJdLCJuYW1lcyI6WyJQcmlzbWFDbGllbnQiLCJnbG9iYWxGb3JQcmlzbWEiLCJnbG9iYWxUaGlzIiwicHJpc21hIiwicHJvY2VzcyIsImNvbm5lY3REQiIsIiRjb25uZWN0Il0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./lib/db.js\n");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../../../webpack-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = __webpack_require__.X(0, ["vendor-chunks/next","vendor-chunks/jose","vendor-chunks/bcryptjs"], () => (__webpack_exec__("(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2Fregister%2Froute&page=%2Fapi%2Fauth%2Fregister%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2Fregister%2Froute.js&appDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CUser%5CDesktop%5Cnextjs%5Cstudiohd%5Cstudiohd&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!")));
module.exports = __webpack_exports__;

})();