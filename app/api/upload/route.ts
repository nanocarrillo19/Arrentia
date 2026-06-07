import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const contractId = formData.get("contractId") as string;

  if (!file || !contractId) {
    return NextResponse.json({ error: "File and contractId required" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), "public", "uploads", "contracts");
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name);
  const filename = `${contractId}-${Date.now()}${ext}`;
  const filepath = path.join(uploadDir, filename);
  await writeFile(filepath, buffer);

  const publicPath = `/uploads/contracts/${filename}`;
  await prisma.contract.update({
    where: { id: contractId },
    data: { documentPath: publicPath },
  });

  return NextResponse.json({ path: publicPath });
}
