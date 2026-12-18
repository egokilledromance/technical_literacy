import { createClient } from "@supabase/supabase-js";

// Учебная проверка чтения отсутствующего района. Не принимает ввод и не меняет БД.
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return new Response(null, { status: 503 });
  const client = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await client.from("districts").select("id")
    .eq("id", "00000000-0000-0000-0000-000000000000").single();
  if (error) {
    console.error("GET /api/kt4-district — ошибка чтения района", error.code,
      error.code === "PGRST116" ? "Ожидался один район, запись недоступна" : "Сбой запроса");
    return Response.json({ error: "Не удалось открыть район" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
