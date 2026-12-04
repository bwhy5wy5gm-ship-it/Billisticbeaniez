import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";

export const maxDuration = 60;

const ALLOWED_EXT = new Set(["mp4", "webm", "mov", "m4v"]);

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!(session?.user as { isAdmin?: boolean })?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { filename } = await req.json();
    const ext = String(filename || "")
      .split(".")
      .pop()
      ?.toLowerCase() || "";
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: "Unsupported format — use MP4, WebM, or MOV" },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Signed upload URL: the browser sends the video bytes straight to
    // Supabase Storage, bypassing the 4.5 MB request limit on Vercel.
    const path = `timelapse-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const { data, error } = await supabase.storage
      .from("uploads")
      .createSignedUploadUrl(path);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: urlData } = supabase.storage.from("uploads").getPublicUrl(path);

    return NextResponse.json({
      signedUrl: data.signedUrl,
      path: data.path,
      publicUrl: urlData.publicUrl,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 500 }
    );
  }
}
