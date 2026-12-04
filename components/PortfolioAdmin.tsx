"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { displayedSrc } from "@/components/ProtectedImage";
import { useSite } from "@/components/site-context";

const ROW_LIMIT = 4;

function imageFiles(list: FileList | File[]) {
  return [...list].filter((file) => file.type.startsWith("image/"));
}

function cloneRows(rows: readonly (readonly string[])[]) {
  return rows.map((row) => [...row]);
}

export function PopupStudio({
  slug,
  blockId,
  rows,
  onClose,
}: {
  slug: string;
  blockId: string;
  rows: readonly (readonly string[])[];
  onClose: () => void;
}) {
  const site = useSite();
  const addInput = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [replacing, setReplacing] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ row: number; index: number } | null>(null);
  const count = rows.reduce((sum, row) => sum + row.length, 0);
  const editing = count > 0;

  const save = async (next: string[][]) => {
    const problem = await site.savePopup(slug, blockId, next.filter((row) => row.length));
    setError(problem ?? "");
  };

  const upload = async (file: File) => {
    const uploaded = await site.uploadFile(`slot:popup.${slug}.${blockId}.${Date.now()}`, file);
    if ("error" in uploaded) {
      setError(uploaded.error);
      return "";
    }
    return uploaded.src;
  };

  const addRows = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    setError("");
    const next = cloneRows(rows);
    for (const file of files) {
      if (next.length >= 40) break;
      const src = await upload(file);
      if (!src) break;
      next.push([src]);
    }
    if (next.length !== rows.length) await save(next);
    setBusy(false);
  };

  const addBeside = async (rowIndex: number, file: File) => {
    if (rows[rowIndex].length >= ROW_LIMIT) {
      setError("В одном ряду не больше четырёх фотографий");
      return;
    }
    setBusy(true);
    setError("");
    const src = await upload(file);
    if (src) {
      const next = cloneRows(rows);
      next[rowIndex].push(src);
      await save(next);
    }
    setBusy(false);
  };

  const replace = async (rowIndex: number, photoIndex: number, file: File) => {
    const token = `${rowIndex}:${photoIndex}`;
    setReplacing(token);
    setBusy(true);
    setError("");
    try {
      const src = await upload(file);
      if (src) {
        const next = cloneRows(rows);
        next[rowIndex][photoIndex] = src;
        await save(next);
      }
    } finally {
      setReplacing(null);
      setBusy(false);
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = cloneRows(rows);
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    void save(next);
  };

  const joinNext = (index: number) => {
    const joined = rows[index].length + rows[index + 1].length;
    if (joined > ROW_LIMIT) {
      setError("В одном ряду не больше четырёх фотографий");
      return;
    }
    const next = cloneRows(rows);
    next[index] = [...next[index], ...next[index + 1]];
    next.splice(index + 1, 1);
    void save(next);
  };

  const splitOut = (rowIndex: number, photoIndex: number) => {
    const next = cloneRows(rows);
    const [src] = next[rowIndex].splice(photoIndex, 1);
    if (!next[rowIndex].length) next.splice(rowIndex, 1, [src]);
    else next.splice(rowIndex + 1, 0, [src]);
    void save(next);
  };

  const reorder = (rowIndex: number, from: number, to: number) => {
    if (from === to || rows[rowIndex].length < 2) return;
    const next = cloneRows(rows);
    const [src] = next[rowIndex].splice(from, 1);
    next[rowIndex].splice(to, 0, src);
    void save(next);
  };

  const editor = (
    <div
      className="admin-popup"
      role="dialog"
      aria-modal="true"
      aria-label={editing ? "Редактировать поп-ап" : "Создать поп-ап"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="admin-popup__sheet"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
      <div className="admin-popup__card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="admin-popup__head">
          <h2>{editing ? "Редактировать поп-ап" : "Создать поп-ап"}</h2>
          <button type="button" onClick={onClose}>
            Закрыть
          </button>
        </div>
        <p className="admin-popup__lead">
          Кадры идут сверху вниз. Фотографии в одной строке можно перетащить и поменять местами. Клик по затемнению закрывает окно.
        </p>
        <div className="admin-popup__stack">
          {rows.map((row, rowIndex) => (
            <section className="admin-popup__line" key={`${row.join("|")}-${rowIndex}`}>
              <div className="admin-popup__line-photos">
                {row.map((src, photoIndex) => (
                  <figure
                    key={`${src}-${photoIndex}`}
                    className={drag?.row === rowIndex && drag.index === photoIndex ? "is-dragging" : undefined}
                    onDragOver={(event) => {
                      if (!drag || drag.row !== rowIndex) return;
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      if (!drag || drag.row !== rowIndex) return;
                      reorder(rowIndex, drag.index, photoIndex);
                      setDrag(null);
                    }}
                  >
                    <img
                      src={displayedSrc(src)}
                      alt=""
                      draggable={row.length > 1}
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", `${rowIndex}:${photoIndex}`);
                        setDrag({ row: rowIndex, index: photoIndex });
                      }}
                      onDragEnd={() => setDrag(null)}
                    />
                    <div className="admin-popup__actions admin-popup__actions--photo">
                      <label className="admin-popup__replace">
                        {replacing === `${rowIndex}:${photoIndex}` ? <span className="admin-photo__ring" aria-hidden /> : null}
                        Заменить
                        <input
                          className="admin-file"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          disabled={replacing !== null}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            if (file) void replace(rowIndex, photoIndex, file);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = cloneRows(rows);
                          next[rowIndex].splice(photoIndex, 1);
                          void save(next);
                        }}
                      >
                        Убрать
                      </button>
                      {row.length > 1 ? (
                        <button type="button" onClick={() => splitOut(rowIndex, photoIndex)}>
                          Отдельной строкой
                        </button>
                      ) : null}
                    </div>
                  </figure>
                ))}
              </div>
              <div className="admin-popup__actions admin-popup__actions--line">
                <button type="button" disabled={rowIndex === 0} onClick={() => move(rowIndex, -1)}>
                  Выше
                </button>
                <button type="button" disabled={rowIndex === rows.length - 1} onClick={() => move(rowIndex, 1)}>
                  Ниже
                </button>
                {rowIndex < rows.length - 1 ? (
                  <button type="button" onClick={() => joinNext(rowIndex)}>
                    В один ряд со следующей
                  </button>
                ) : null}
                <label>
                  Добавить рядом
                  <input
                    className="admin-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    hidden
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) void addBeside(rowIndex, file);
                    }}
                  />
                </label>
              </div>
            </section>
          ))}
        </div>
        <div
          className={`admin-popup__drop${over ? " is-over" : ""}`}
          onDragEnter={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            setOver(true);
          }}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            void addRows(imageFiles(event.dataTransfer.files));
          }}
          onClick={() => addInput.current?.click()}
        >
          {busy ? "Загружаю…" : "Новая строка: перетащите фотографию или выберите файл"}
          <input
            ref={addInput}
            className="admin-file"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            hidden
            onClick={(event) => event.stopPropagation()}
            onChange={(event) => {
              const files = event.target.files ? imageFiles(event.target.files) : [];
              event.target.value = "";
              void addRows(files);
            }}
          />
        </div>
        {error ? <p className="admin-note">{error}</p> : null}
      </div>
      </div>
    </div>
  );

  return createPortal(editor, document.body);
}
