"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AdminCredentialChange } from "@/components/AdminCredentialChange";

export function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [changing, setChanging] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    void fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    })
      .then(async (response) => {
        if (response.ok) {
          window.location.assign("/");
          return;
        }
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Неверный логин или пароль");
        setBusy(false);
      })
      .catch(() => {
        setError("Не удалось войти");
        setBusy(false);
      });
  };

  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <h1>{changing ? "Смена входа" : "Вход"}</h1>
        {changing ? (
          <>
            <AdminCredentialChange
              onSuccess={() => {
                setChanging(false);
                setUsername("");
                setPassword("");
                setNotice("Логин и пароль обновлены. Войдите с новыми данными.");
                setError("");
              }}
            />
            <button
              type="button"
              className="admin-login__ghost"
              onClick={() => {
                setChanging(false);
                setError("");
              }}
            >
              Назад ко входу
            </button>
          </>
        ) : (
          <form className="admin-credential-form" onSubmit={submit}>
            <label>
              Логин
              <input
                name="username"
                autoComplete="username"
                autoCapitalize="off"
                spellCheck={false}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </label>
            <label>
              Пароль
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {notice ? <p className="admin-login__note">{notice}</p> : null}
            {error ? <p className="admin-login__error">{error}</p> : null}
            <button type="submit" disabled={busy}>
              {busy ? "Проверяю…" : "Войти"}
            </button>
            <button
              type="button"
              className="admin-login__ghost"
              onClick={() => {
                setChanging(true);
                setError("");
                setNotice("");
              }}
            >
              Сменить логин и пароль
            </button>
          </form>
        )}
        <Link href="/">На сайт</Link>
      </div>
    </main>
  );
}
