"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import { Modal } from "./Modal";

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  loading = false,
  tone = "danger",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  tone?: "danger" | "primary";
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      mobileFull={false}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={
            tone === "danger"
              ? "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-rose/10 text-rose"
              : "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lilac text-primary"
          }
        >
          <AlertTriangle className="h-5 w-5" />
        </span>
        <p className="pt-1 text-[13.5px] leading-relaxed text-ink-soft">{description}</p>
      </div>
    </Modal>
  );
}
