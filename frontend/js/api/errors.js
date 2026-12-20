/* ==========================================================================
   Floral El Afghani — Shared ApiError Class (mock.js & http.js)
   ========================================================================== */

export class ApiError extends Error {
  constructor(status, code, message, fields = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    if (fields) this.fields = fields;
  }
}
