import { prisma } from "@/lib/prisma";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const row = await prisma.enquiry.findFirst({
    where: {
      details: { path: ["token"], equals: (await params).id },
      status: "Confirmed",
      payment: "Link sent",
      expires: { gt: new Date() },
    },
  });
  if (!row)
    return new Response(
      "Link unavailable. Contact BKK by TukTuk for a new link.",
      { status: 410 },
    );
  return new Response(null, {
    status: 302,
    headers: {
      Location: (row.details as Record<string, string>).url,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
