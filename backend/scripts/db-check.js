process.removeAllListeners("warning");
process.on("warning", () => {});

let prisma;

function redact(message) {
  return String(message).replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/gi, "[redacted]");
}

try {
  ({ prisma } = await import("../src/lib/prisma.js"));
  await prisma.$queryRaw`SELECT 1`;
  console.log("DB OK");
} catch (error) {
  console.error(redact(error?.message ?? error));
  process.exitCode = 1;
} finally {
  if (prisma) {
    try {
      await prisma.$disconnect();
    } catch {}
  }
}
