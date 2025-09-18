"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { createNotification } from "@/lib/firebase/services";
import { toast } from "react-hot-toast";

interface NotificationsPanelProps {
  messId: string;
  notifications: { id: string; message: string; type: string; dueDate?: string }[];
}

export const NotificationsPanel = ({ messId, notifications }: NotificationsPanelProps) => {
  const t = useTranslations("notifications");
  const [message, setMessage] = useState("");
  const [dueDate, setDueDate] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!message.trim()) return;
    try {
      setLoading(true);
      await createNotification(messId, {
        message,
        type: "custom",
        dueDate,
      });
      toast.success(t("success"));
      setMessage("");
      setDueDate(undefined);
    } catch (error) {
      console.error(error);
      toast.error(t("error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-col gap-3 md:flex-row">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t("placeholder")}
          className="flex-1 rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-2 text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
        />
        <input
          type="date"
          value={dueDate ?? ""}
          onChange={(event) => setDueDate(event.target.value || undefined)}
          className="rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-2 text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={loading}
          className="rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500 px-6 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? t("adding") : t("add")}
        </button>
      </div>
      <ul className="space-y-3">
        {notifications.length === 0 && (
          <li className="rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-3 text-slate-500 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-slate-300">
            {t("empty")}
          </li>
        )}
        {notifications.map((notification) => (
          <li
            key={notification.id}
            className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-3 text-left dark:border-slate-700/60 dark:bg-slate-900/60"
          >
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-white">
                {notification.message}
              </p>
              {notification.dueDate && (
                <p className="text-xs text-slate-500 dark:text-slate-300">
                  {t("due", { date: new Date(notification.dueDate).toLocaleDateString() })}
                </p>
              )}
            </div>
            <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-cyan-500">
              {notification.type}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};