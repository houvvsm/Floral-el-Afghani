/* ==========================================================================
   Floral El Afghani — Configuration
   Switch USE_MOCK to false when connecting the real backend.
   ========================================================================== */

export const CONFIG = {
  USE_MOCK: false,
  API_BASE: "/api/v1",
  WHATSAPP_NUMBER: "212701131304", // From existing site (+212 701 13 13 04)
  ADMIN_EMAIL: "contact@parfumierelafghani.com", // From existing site
  MOCK_LATENCY_MS: [200, 400],
  // Delivery fees per city in centimes (PLACEHOLDER - not present in existing code, to confirm)
  CITIES: {
    Casablanca: 2000,
    Rabat: 3500,
    Marrakech: 4000,
    Tanger: 4000,
    Agadir: 4500,
    "Fès": 4000,
    Autre: 4500
  },
  FREE_SHIPPING_THRESHOLD: 30000 // 300 DH in centimes (PLACEHOLDER - to confirm)
};
