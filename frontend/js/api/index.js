/* ==========================================================================
   Floral El Afghani — Swappable API Facade
   Pages and components import ONLY from this file.
   Switching to the real backend requires changing ONLY CONFIG.USE_MOCK.
   ========================================================================== */

import { CONFIG } from "../config.js";
import * as mockApi from "./mock.js";
import * as httpApi from "./http.js";

const impl = CONFIG.USE_MOCK ? mockApi : httpApi;

export const getProducts = (...a) => impl.getProducts(...a);
export const getProduct = (...a) => impl.getProduct(...a);
export const getCategoryCounts = (...a) => impl.getCategoryCounts(...a);
export const getFeaturedProducts = (...a) => impl.getFeaturedProducts(...a);
export const getReviews = (...a) => impl.getReviews(...a);
export const getSettingsPublic = (...a) => impl.getSettingsPublic(...a);

export const register = (...a) => impl.register(...a);
export const login = (...a) => impl.login(...a);
export const logout = (...a) => impl.logout(...a);
export const getMe = (...a) => impl.getMe(...a);

export const createOrder = (...a) => impl.createOrder(...a);
export const trackOrder = (...a) => impl.trackOrder(...a);
export const getMyOrders = (...a) => impl.getMyOrders(...a);

export const getAdminStats = (...a) => impl.getAdminStats(...a);
export const listAdminProducts = (...a) => impl.listAdminProducts(...a);
export const createProduct = (...a) => impl.createProduct(...a);
export const updateProduct = (...a) => impl.updateProduct(...a);
export const deleteProduct = (...a) => impl.deleteProduct(...a);
export const uploadImage = (...a) => impl.uploadImage(...a);
export const listAdminOrders = (...a) => impl.listAdminOrders(...a);
export const getAdminOrder = (...a) => impl.getAdminOrder(...a);
export const updateOrderStatus = (...a) => impl.updateOrderStatus(...a);
export const listAdminCustomers = (...a) => impl.listAdminCustomers(...a);
export const listLogs = (...a) => impl.listLogs(...a);
export const exportLogsCsv = (...a) => impl.exportLogsCsv(...a);
export const getSettings = (...a) => impl.getSettings(...a);
export const updateSettings = (...a) => impl.updateSettings(...a);
