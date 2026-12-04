"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminCredentialChange } from "@/components/AdminCredentialChange";
import { useSite } from "@/components/site-context";

export function AdminBar() {
  const site = useSite();
  const router = useRouter();
  const importRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [changing, setChanging] = useState(false);
  if (!site.isAdmin) return null;

  return (
    <>
    {changing ? (
      <div className="admin-credentials">
        <div className="admin-login__card">
          <h2>Смена входа</h2>
          <AdminCredentialChange
            onSuccess={() => {
              window.location.assign("/dromadmin");
            }}
          />
          <button type="button" className="admin-login__ghost" onClick={() => setChanging(false)}>
            Закрыть
          </button>
        </div>
      </div>
    ) : null}
    <div className="admin-bar">
      <button
        type="button"
        className="admin-bar__publish"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setNote("");
          void site.publish().then((problem) => {
            setNote(problem ?? "Сайт обновлён");
            if (!problem) router.refresh();
            setBusy(false);
          });
        }}
      >
        {busy ? "Обновляю…" : "Обновить сайт"}
      </button>
      <button
        type="button"
        className="admin-bar__export"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setNote("");
          void site.exportPack().then((problem) => {
            setNote(problem ?? "Экспорт скачан");
            setBusy(false);
          });
        }}
      >
        Экспорт
      </button>
      <button
        type="button"
        className="admin-bar__import"
        disabled={busy}
        onClick={() => importRef.current?.click()}
      >
        Импорт
      </button>
      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        className="admin-bar__file"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          setNote("");
          void site.importPack(file).then((problem) => {
            if (problem) {
              setNote(problem);
              setBusy(false);
            }
          });
        }}
      />
      <button type="button" className="admin-bar__credentials" onClick={() => setChanging(true)}>
        Сменить логин и пароль
      </button>
      <button
        type="button"
        className="admin-bar__leave"
        onClick={() => {
          void site.logout().then(() => window.location.assign("/"));
        }}
      >
        Выйти
      </button>
      {note ? <span className="admin-bar__note">{note}</span> : null}
      {site.storage ? (
        <span className="admin-bar__storage" title="Где хранится контент">
          {site.storage === "postgres" ? "БД" : "файл"}
        </span>
      ) : null}
    </div>
    </>
  );
}
