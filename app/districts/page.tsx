"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DistrictForm } from "@/components/district-form";
import { ratings, message, type District, type Draft } from "@/lib/districts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db = typeof window !== "undefined" && url && key?.startsWith("sb_publishable_")
  && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ? createClient(url, key) : null;

export default function Districts() {
  const [user, setUser] = useState<string | null>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!db) { setUser(null); return; }
    const { data } = db.auth.onAuthStateChange((_, session) => {
      setUser(session?.user.id ?? null);
      setError("");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <main className="phone">
    <section className="overflow-y-auto p-5 space-y-5 [overflow-wrap:anywhere] [&_button]:rounded-control [&_button]:px-3 [&_button]:min-h-11 [&_button]:font-semibold [&_button:disabled]:opacity-50">
      <header className="flex items-center justify-between">
        <Link href="/">‹ Главная</Link>
        <strong className="text-logo tracking-tighter">HooD</strong>
      </header>
      <div>
        <p className="text-label uppercase tracking-wider text-secondary">Санкт-Петербург</p>
        <h1 className="text-heading font-semibold leading-tight tracking-tight">Мой выбор</h1>
      </div>
      {user === undefined ? <p>Проверяем вход…</p> : !db ?
        <p role="status">База районов ещё не подключена. Вернись на главную, чтобы продолжить анкету.</p> :
        user ? <Catalog key={user} client={db} user={user} /> :
        <form className="space-y-4" onSubmit={async event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setBusy(true);
          setError("");
          try {
            const result = await db.auth.signInWithPassword({
              email: String(form.get("email")).trim(), password: String(form.get("password")),
            });
            if (result.error) setError(result.error.code === "invalid_credentials"
              ? "Проверь почту и пароль и попробуй снова." : message());
          } catch { setError(message()); }
          finally { setBusy(false); }
        }}>
          <p>Войди, чтобы посмотреть районы и сохранить понравившиеся.</p>
          <label className="block">Электронная почта<input type="email" name="email" autoComplete="username" required /></label>
          <label className="block">Пароль<input type="password" name="password" autoComplete="current-password" required /></label>
          {error && <p role="alert" className="text-danger">{error}</p>}
          <button className="w-full bg-lime" disabled={busy}>{busy ? "Входим…" : "Войти"}</button>
        </form>}
    </section>
  </main>;
}

type CatalogData = { role: string; districts: District[]; saved: string[] };

function Catalog({ client, user }: { client: SupabaseClient; user: string }) {
  const [data, setData] = useState<CatalogData>();
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editor, setEditor] = useState<District | "new">();
  const [favorites, setFavorites] = useState(false);

  useEffect(() => {
    let current = true;
    async function read() {
      const [profile, areas, saved] = await Promise.all([
        client.from("profiles").select("role").eq("id", user).single(),
        client.from("districts").select("*").order("name"),
        client.from("favorites").select("district_id").eq("user_id", user),
      ]);
      if (!current) return;
      if (!profile.data || !areas.data || !saved.data) {
        setError("Не удалось загрузить районы и профиль. Обнови список или войди заново.");
        return;
      }
      setData({ role: profile.data.role, districts: areas.data,
        saved: saved.data.map(row => row.district_id) });
    }
    read().catch(() => { if (current) setError(message()); });
    return () => { current = false; };
  }, [client, user, version]);

  function refresh() {
    setError("");
    setData(undefined);
    setVersion(n => n + 1);
  }

  async function change(request: PromiseLike<{ error: { code: string } | null }>) {
    setBusy(true);
    setError("");
    try {
      const result = await request;
      if (result.error) { setError(message(result.error.code)); return; }
      if (editor) setFavorites(false);
      setEditor(undefined);
      refresh();
    } catch { setError(message()); }
    finally { setBusy(false); }
  }

  function save(draft: Draft) {
    const table = client.from("districts");
    const query = editor && editor !== "new"
      ? table.update(draft).eq("id", editor.id) : table.insert(draft);
    return change(query.select("id").single());
  }

  const moderator = data?.role === "moderator";
  const area = new URLSearchParams(window.location.search).get("area");
  const list = data?.districts.filter(d => !favorites || data.saved.includes(d.id))
    .sort((a, b) => Number(b.name === area) - Number(a.name === area));
  return <>
    <div className="flex items-center justify-between text-secondary">
      <span>{data && (moderator ? "Модератор" : "Переезжающий")}</span>
      <button disabled={busy} onClick={async () => {
        const result = await client.auth.signOut({ scope: "local" });
        if (result.error) setError("Не удалось выйти. Проверь сеть и повтори выход.");
      }}>Выйти</button>
    </div>
    {editor && moderator ?
      <DistrictForm district={editor === "new" ? undefined : editor} save={save}
        error={error} busy={busy} cancel={() => { setEditor(undefined); setError(""); }} /> :
      <>
        {error && <div role="alert" className="text-danger sticky top-0 bg-canvas">
          {error} <button disabled={busy} onClick={refresh}>Обновить список</button>
        </div>}
        {!data ? !error && <p role="status">Загружаем районы…</p> :
          <fieldset disabled={busy} className="space-y-3">
            <div className="flex gap-2">
              <button aria-pressed={!favorites} className="grow aria-pressed:bg-lime" onClick={() => setFavorites(false)}>Все районы</button>
              <button aria-pressed={favorites} className="grow aria-pressed:bg-lime" onClick={() => setFavorites(true)}>Избранное</button>
            </div>
            {moderator && <button className="w-full bg-surface" onClick={() => {
              setEditor("new"); setError("");
            }}>+ Добавить район</button>}
            {!list?.length && <p role="status" className="py-6 text-secondary">{favorites
              ? "В избранном пока пусто. Открой все районы и сохрани понравившийся."
              : "Районов пока нет."}</p>}
            {list?.map(d => {
              const selected = data.saved.includes(d.id);
              return <article key={d.id} className="rounded-panel bg-surface p-4 space-y-3">
                <h2 className="text-xl font-semibold">{d.name}</h2>
                <p>{d.rent.toLocaleString("ru-RU")} ₽ в месяц</p>
                <p>{d.description}</p>
                <details>
                  <summary className="cursor-pointer font-semibold">Подробнее о районе</summary>
                  <dl className="my-3">{Object.entries(ratings).map(([field, title]) =>
                    <div className="flex justify-between" key={field}>
                      <dt>{title}</dt><dd>{d[field as keyof typeof ratings]} из 5</dd>
                    </div>)}</dl>
                  <p>Плюсы · {d.pros}</p><p>Минусы · {d.cons}</p>
                  <a className="block underline py-3" href={d.search_url} target="_blank" rel="noopener noreferrer">Искать квартиру ↗</a>
                </details>
                <button aria-pressed={selected} className="w-full bg-fog aria-pressed:bg-lime"
                  onClick={() => change((selected
                    ? client.from("favorites").delete().eq("user_id", user).eq("district_id", d.id)
                    : client.from("favorites").insert({ district_id: d.id })).select("district_id").single())}>
                  {selected ? "Убрать из избранного" : "В избранное"}
                </button>
                {moderator && <div className="flex justify-between">
                  <button onClick={e => {
                    e.currentTarget.closest("section")?.scrollTo(0, 0);
                    setError(""); setEditor(d);
                  }}>Изменить</button>
                  <button className="text-danger" onClick={() => {
                    if (window.confirm("Удалить район «" + d.name + "»?"))
                      void change(client.from("districts").delete().eq("id", d.id).select("id").single());
                  }}>Удалить</button>
                </div>}
              </article>;
            })}
          </fieldset>}
      </>}
  </>;
}
