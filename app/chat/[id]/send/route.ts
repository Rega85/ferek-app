import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { sendMessage } from "@/lib/chat";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const message = String(formData.get("message") ?? "").trim();
  const supabase = await createClient();
  const origin = new URL(request.url).origin;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/auth/login?next=/chat/${id}`, 303);
  }

  if (!message) {
    return NextResponse.redirect(`${origin}/chat/${id}`, 303);
  }

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, buyer_id, seller_id, listing:listings(title)")
    .eq("id", id)
    .single();

  if (!conversation || (conversation.buyer_id !== user.id && conversation.seller_id !== user.id)) {
    return NextResponse.redirect(`${origin}/chat`, 303);
  }

  const listing = conversation.listing as unknown as { title: string } | null;
  await sendMessage(supabase, {
    conversationId: id,
    senderId: user.id,
    recipientId: conversation.buyer_id === user.id ? conversation.seller_id : conversation.buyer_id,
    listingTitle: listing?.title ?? "inzerát",
    content: message,
  });

  return NextResponse.redirect(`${origin}/chat/${id}`, 303);
}
