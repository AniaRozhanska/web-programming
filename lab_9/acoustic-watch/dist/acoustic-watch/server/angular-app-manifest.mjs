
export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  baseHref: "./",
  criticalCssPlans: [[1,"/styles-5INURTSO.css",0,[],[],[]]],
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "route": "/"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    "index.csr.html": {size: 439, hash: "ae94f9f10dfedb0b", text: () => import("./assets-chunks/index.csr.html.mjs").then(m => m.default)},
    "index.server.html": {size: 952, hash: "64928df568cd99ae", text: () => import("./assets-chunks/index.server.html.mjs").then(m => m.default)},
    "index.html": {size: 5872, hash: "82de3dd8eda44d29", text: () => import("./assets-chunks/index.html.mjs").then(m => m.default)}
  },
};
