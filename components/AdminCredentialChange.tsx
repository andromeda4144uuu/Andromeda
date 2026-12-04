"use client";

import { useState, type FormEvent } from "react";

export function AdminCredentialChange({ onSuccess }: { onSuccess: () => void }) {
  const [code, setCode] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (password !== repeat) {
      setError("Пароли не совпадают");
      return;
    }
    setBusy(true);
    setError("");
    void fetch("/api/admin/credentials", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, username, password }),
    })
      .then(async (response) => {
        if (response.ok) {
          setCode("");
          setPassword("");
          setRepeat("");
          onSuccess();
          return;
        }
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Не удалось сменить логин и пароль");
        setBusy(false);
      })
      .catch(() => {
        setError("Не удалось сменить логин и пароль");
        setBusy(false);
      });
  };

  return (
    <form className="admin-credential-form" onSubmit={submit}>
      <label>
        Кодовое слово
        <input
          name="codeword"
          type="password"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          required
        />
      </label>
      <label>
        Новый логин
        <input
          name="new-username"
          autoComplete="username"
          autoCapitalize="off"
          spellCheck={false}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </label>
      <label>
        Новый пароль
        <input
          name="new-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
      </label>
      <label>
        Повтор пароля
        <input
          name="repeat-password"
          type="password"
          autoComplete="new-password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          minLength={8}
          required
        />
      </label>
      {error ? <p className="admin-login__error">{error}</p> : null}
      <button type="submit" disabled={busy}>
        {busy ? "Сохраняю…" : "Сохранить"}
      </button>
    </form>
  );
}
