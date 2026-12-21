/* ==========================================================================
   Floral El Afghani — Legacy Product Shape Converter
   Converts API product shape back to exact data.js object shape.
   ========================================================================== */

export function toLegacy(product) {
  const isDiffuser = product.type === "diffuseur";
  const priceCentimes = product.variants && product.variants[0] ? product.variants[0].price : Math.round((product.price || 0) * 100);
  return {
    id: product.id,
    slug: product.slug,
    num: product.num || "N° 00",
    name: product.name,
    category: isDiffuser ? "diffuseur" : product.category,
    subCategory: isDiffuser ? (product.subCategory || product.category) : null,
    price: Math.round(priceCentimes / 100),
    format: product.format || (product.variants && product.variants[0] ? product.variants[0].label : ""),
    image: product.image || (product.images && product.images[0] ? product.images[0].url : "../assets/perfume-homme.jpg"),
    intensity: product.intensity ?? 80,
    longevity: product.longevity ?? 85,
    chord: product.chord || { fr: "", en: "" },
    description: product.description,
    notes: product.notes
  };
}
