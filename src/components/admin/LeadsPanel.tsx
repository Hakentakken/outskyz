"use client";
import { useEffect, useState } from "react";
import { loadBrowserSupabaseClient } from "@/lib/supabase/client";
interface Enquiry {
  id: string;
  name: string;
  email: string;
  interest: string;
  message: string;
  event_date: string | null;
  location: string;
  created_at: string;
}
interface Subscriber {
  email: string;
  created_at: string;
}
export function LeadsPanel() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [status, setStatus] = useState("Loading enquiries...");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const client = await loadBrowserSupabaseClient();
        const [enquiries, subscribers] = await Promise.all([
          client
            .from("enquiries")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(100),
          client
            .from("newsletter_subscriptions")
            .select("email,created_at")
            .order("created_at", { ascending: false })
            .limit(100),
        ]);
        if (enquiries.error || subscribers.error)
          throw new Error(
            "Could not load the inbox. Check the database migration and retry.",
          );
        if (cancelled) return;
        setEnquiries(enquiries.data as Enquiry[]);
        setSubscribers(subscribers.data as Subscriber[]);
        setStatus("");
      } catch (error) {
        if (!cancelled)
          setStatus(
            error instanceof Error
              ? error.message
              : "Could not load the inbox.",
          );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-ivory text-2xl">
          Enquiries & subscribers
        </h3>
        <button
          type="button"
          onClick={() => setRefresh((v) => v + 1)}
          className="border-gold/40 text-gold min-h-11 rounded border px-4"
        >
          Refresh
        </button>
      </div>
      <p role="status" className="text-muted text-sm">
        {status || "Showing the latest 100 entries in each list."}
      </p>
      <div className="space-y-4">
        {enquiries.map((item) => (
          <article key={item.id} className="border-gold/20 rounded border p-5">
            <h4 className="text-ivory font-semibold">{item.name}</h4>
            <a className="text-gold" href={`mailto:${item.email}`}>
              {item.email}
            </a>
            <p className="text-muted mt-2 text-sm">
              {[item.interest, item.event_date, item.location]
                .filter(Boolean)
                .join(" ? ")}
            </p>
            <p className="text-ivory/80 mt-3 break-words whitespace-pre-wrap">
              {item.message}
            </p>
            <time className="text-muted mt-3 block text-xs">
              {new Date(item.created_at).toLocaleString()}
            </time>
          </article>
        ))}
        {!status && enquiries.length === 0 && (
          <p className="text-muted">No enquiries yet.</p>
        )}
      </div>
      <div>
        <h4 className="font-display text-ivory mb-4 text-xl">
          Newsletter subscribers
        </h4>
        <ul className="text-muted space-y-2">
          {subscribers.map((item) => (
            <li key={item.email} className="break-all">
              {item.email}
            </li>
          ))}
        </ul>
        {!status && subscribers.length === 0 && (
          <p className="text-muted">No subscribers yet.</p>
        )}
      </div>
    </div>
  );
}
