/* ==========================================================================
   Floral El Afghani — Global Bridge for Classic Scripts
   Exposes window.FEA_API and dispatches "fea:api-ready".
   ========================================================================== */

import * as api from "./index.js";

window.FEA_API = api;
window.dispatchEvent(new CustomEvent("fea:api-ready", { detail: api }));
