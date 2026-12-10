import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";

export const maxDuration = 60;

const VIDEO_EXT = ["mp4", "webm", "mov", "m4v", "ogv"];

/**
 * Issue a signed upload URL so the browser can send large videos straight to
 * Supabase storage — Vercel's 4.5 MB request limit applies to our own API
 * routes, not to direct-to-storage uploads.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!(session?.user as { isAdmin?: boolean })?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = (await req.json().catch(() => ({}))) as { name?: string };
    const ext = (name?.split(".").pop() || "").toLowerCase();
    if (!VIDEO_EXT.includes(ext)) {
      return NextResponse.json(
        { error: "Unsupported file type — use mp4, webm, or mov." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const path = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

    const { data, error } = await supabase.storage
      .from("uploads")
      .createSignedUploadUrl(path);
    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Could not create upload URL" },
        { status: 500 }
      );
    }

    const { data: pub } = supabase.storage.from("uploads").getPublicUrl(path);
    return NextResponse.json({ signedUrl: data.signedUrl, publicUrl: pub.publicUrl });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
