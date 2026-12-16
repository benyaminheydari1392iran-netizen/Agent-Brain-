import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Issues client-upload tokens so the browser uploads straight to Vercel Blob
 * (no 4.5MB serverless body limit, big videos work). After the upload finishes
 * the client records the file via POST /api/u { op: "file.add" }.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        const u = await getSessionUser();
        if (!u) throw new Error("unauthorized");
        if (!pathname.startsWith(`users/${u}/uploads/`)) throw new Error("bad path");
        return {
          addRandomSuffix: true,
          maximumSizeInBytes: 2 * 1024 * 1024 * 1024, // 2 GB
          tokenPayload: JSON.stringify({ u }),
        };
      },
      onUploadCompleted: async () => {
        /* metadata is saved by the client; nothing to do here */
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
