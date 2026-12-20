import { prisma } from "../src/lib/prisma.js";
import { FEATURED_IDS, SEED_PRODUCTS, SEED_REVIEWS, SEED_SETTINGS } from "./seed-data.js";

const DEFAULT_STOCK = 50; // Handoff placeholder.

function redact(value) {
  return String(value).replace(
    /(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|mssql|redis|amqp|file):\/\/[^\s"'<>]+/gi,
    "[redacted]"
  );
}

function productFields(p) {
  const isDiffuser = p.category === "diffuseur";
  return {
    name: p.name,
    type: isDiffuser ? "diffuseur" : "parfum",
    category: isDiffuser ? p.subCategory : p.category,
    num: p.num,
    featured: FEATURED_IDS.has(p.id),
    status: "published",
    intensity: p.intensity,
    longevity: p.longevity,
    chord: p.chord,
    description: p.description,
    notes: p.notes,
    // mock.js exposes `images` as [{ url }]; toLegacy() derives `image` from images[0].url.
    images: [{ url: p.image, alt: p.name }],
    original: { image: null, inspiredBy: null, show: false }
  };
}

async function main() {
  for (const p of SEED_PRODUCTS) {
    const fields = productFields(p);
    const product = await prisma.product.upsert({
      where: { slug: p.id },
      create: { slug: p.id, ...fields },
      update: fields
    });

    const priceCents = Math.round(p.price * 100); // MAD -> centimes, applied exactly once.
    await prisma.productVariant.upsert({
      where: { productId_label: { productId: product.id, label: p.format } },
      create: {
        productId: product.id,
        label: p.format,
        price: priceCents,
        comparePrice: null,
        stock: DEFAULT_STOCK
      },
      update: { price: priceCents, comparePrice: null, stock: DEFAULT_STOCK }
    });
  }

  await prisma.setting.upsert({
    where: { id: 1 },
    create: { id: 1, ...SEED_SETTINGS },
    update: { ...SEED_SETTINGS }
  });

  for (const review of SEED_REVIEWS) {
    await prisma.review.upsert({
      where: { id: review.id },
      create: { ...review, published: true },
      update: { ...review, published: true }
    });
  }

  const [products, variants, reviews, settings] = await Promise.all([
    prisma.product.count(),
    prisma.productVariant.count(),
    prisma.review.count(),
    prisma.setting.count()
  ]);
  console.log(
    `products=${products} variants=${variants} reviews=${reviews} settings=${settings}`
  );
}

main()
  .catch((error) => {
    console.error(`${error?.code ?? "SEED_FAILED"}: ${redact(error?.message ?? error)}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
