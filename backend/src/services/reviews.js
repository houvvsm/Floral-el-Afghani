import { prisma } from "../lib/prisma.js";

// Matches the public Review shape from mock.js: no `published` or `createdAt`.
export async function getReviews() {
  return prisma.review.findMany({
    where: { published: true },
    select: { id: true, rating: true, quote: true, author: true },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }]
  });
}
