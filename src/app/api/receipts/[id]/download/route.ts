import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { getStorage } from "@/lib/storage/local";
import { assertOwnership } from "@/lib/auth/session";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Nicht authentifiziert" }, { status: 401 });
  }

  const { id } = await params;
  const owns = await assertOwnership(session.user.id, "receipt", id);
  if (!owns) {
    return NextResponse.json({ error: "Zugriff verweigert" }, { status: 403 });
  }

  const receipt = await prisma.receipt.findUnique({
    where: { id },
    include: { files: true },
  });
  if (!receipt || receipt.files.length === 0) {
    return NextResponse.json({ error: "Datei nicht gefunden" }, { status: 404 });
  }

  const file = receipt.files[0];
  const storage = getStorage();
  const buffer = await storage.get(file.storageKey);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `attachment; filename="${file.originalName}"`,
    },
  });
}
