import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { routeChatMessage } from "@/lib/chat-engine";

const chatSchema = z.object({
  message: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const { message } = chatSchema.parse(await request.json());
  const response = await routeChatMessage(message);
  return NextResponse.json(response);
}
