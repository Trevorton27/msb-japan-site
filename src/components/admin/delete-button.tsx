"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type DeleteResult = { success: true } | { success: false; reason?: string };

/**
 * Delete button with a confirm dialog, for admin edit pages. `action` is a
 * server action already bound to the record id; on success the admin is
 * sent to `redirectTo` (the list page).
 */
export function DeleteButton({
  action,
  redirectTo,
  title,
  body,
  labels,
  reasons = {},
}: {
  action: () => Promise<DeleteResult>;
  redirectTo: string;
  title: string;
  body: string;
  labels: {
    delete: string;
    cancel: string;
    deleting: string;
    deleteFailed: string;
  };
  /** Messages for failure reasons the action can return. */
  reasons?: Record<string, string>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setPending(true);
    setError("");
    try {
      const result = await action();
      if (result.success) {
        router.push(redirectTo);
        return;
      }
      setError(
        (result.reason && reasons[result.reason]) || labels.deleteFailed
      );
    } catch {
      setError(labels.deleteFailed);
    }
    setPending(false);
  }

  function close() {
    if (pending) return;
    setOpen(false);
    setError("");
  }

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        {labels.delete}
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/10"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-sm rounded-lg border bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && close()}
          >
            <h3 id="delete-dialog-title" className="mb-2 font-semibold">
              {title}
            </h3>
            <p className="mb-4 text-sm text-gray-600">{body}</p>
            {error && (
              <p role="alert" className="mb-4 text-sm text-red-600">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={close}
                disabled={pending}
                autoFocus
              >
                {labels.cancel}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={pending}
              >
                {pending ? labels.deleting : labels.delete}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
