import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { members, rotation, startDate, coverage } = body;
    const prompt = `You are an SRE/on-call scheduling expert. Generate a comprehensive on-call rotation schedule.

Team Members:
${members || "N/A"}

Rotation Type: ${rotation || "weekly"}
Start Date: ${startDate || "Next Monday"}
Coverage Requirements: ${coverage || "Standard business hours + on-call"}

Generate:
1. Rotation Schedule table (primary on-call for 8 weeks, showing dates and names)
2. Primary and secondary assignments
3. Handoff procedure notes (how to hand off, what to include)
4. Escalation contacts and paths
5. Timezone-aware scheduling notes
6. Holiday/coverage exception handling
7. Best practices for ${rotation} rotations

Make the schedule fair and balanced. Account for time zones if provided. Format as a clear, actionable schedule document.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
