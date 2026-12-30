"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { loadBrowserSupabaseClient } from "@/lib/supabase/client";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Container } from "@/components/ui/Container";

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  payment_id: string | null;
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [feedback, setFeedback] = useState("");
  const [checking, setChecking] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const supabase = await loadBrowserSupabaseClient();
        const { data, error } = await supabase
          .from("orders")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!cancelled) setOrders(data as Order[]);
      } catch {
        if (!cancelled)
          setFeedback(
            "Could not load your orders. Please refresh and try again.",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, refresh]);

  const checkPayment = async (orderId: string) => {
    setChecking(true);
    setFeedback("");
    try {
      const client = await loadBrowserSupabaseClient();
      const { data } = await client.auth.getSession();
      const response = await fetch("/api/checkout/reconcile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session?.access_token ?? ""}`,
        },
        body: JSON.stringify({ orderId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setFeedback(
        result.paid
          ? "Payment confirmed."
          : "Payment has not been captured yet. Please check again shortly.",
      );
      setRefresh((v) => v + 1);
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Could not check payment.",
      );
    } finally {
      setChecking(false);
    }
  };

  if (!user) {
    return (
      <>
        <PageHero
          heading="YOUR ORDERS"
          subtitle="Sign in to view your orders."
          image="/resources/bg/9f7b8472926d4b68912d551bc382710a.jpg"
        />
        <Section background="default" spacing="large">
          <Container>
            <div className="mx-auto max-w-md text-center">
              <h2 className="font-display text-ivory text-2xl">
                Please Sign In
              </h2>
              <p className="text-muted mt-3">Sign in to view your orders.</p>
              <Link
                href="/login"
                className="bg-gold hover:bg-gold-bright mt-8 inline-flex items-center justify-center rounded-sm px-8 py-3.5 text-sm font-semibold tracking-widest text-black uppercase transition-all duration-300"
              >
                Sign In
              </Link>
            </div>
          </Container>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHero
        heading="YOUR ORDERS"
        subtitle="Track your adventure bookings."
        image="/resources/bg/9f7b8472926d4b68912d551bc382710a.jpg"
      />
      <Section background="default" spacing="large">
        <Container>
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setRefresh((v) => v + 1)}
              className="border-gold/30 text-gold min-h-11 rounded border px-4 text-sm"
            >
              Refresh orders
            </button>
            <p role="status" className="text-muted text-sm">
              {feedback}
            </p>
          </div>
          {loading ? (
            <p className="text-muted text-center">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="mx-auto max-w-md text-center">
              <h2 className="font-display text-ivory text-2xl">
                No orders yet
              </h2>
              <p className="text-muted mt-3">
                Book your first adventure today.
              </p>
              <Link
                href="/adventures"
                className="bg-gold hover:bg-gold-bright mt-8 inline-flex items-center justify-center rounded-sm px-8 py-3.5 text-sm font-semibold tracking-widest text-black uppercase transition-all duration-300"
              >
                Explore Adventures
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border-gold/20 bg-void/50 flex flex-col gap-4 rounded-md border p-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-gold text-xs tracking-widest uppercase">
                      {order.order_number}
                    </p>
                    <h3 className="font-display text-ivory mt-1 text-lg">
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: order.currency,
                      }).format(Number(order.total_amount))}
                    </h3>
                    <p className="text-muted mt-1 text-xs">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <span
                      className={`rounded-sm px-3 py-1 text-xs font-semibold tracking-widest uppercase ${
                        order.status === "paid"
                          ? "bg-green-500/20 text-green-400"
                          : order.status === "pending"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {order.status}
                    </span>
                    {order.status === "pending" && (
                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => checkPayment(order.id)}
                        className="border-gold/30 text-gold min-h-11 rounded border px-3 text-sm disabled:opacity-50"
                      >
                        {checking ? "Checking..." : "Check payment"}
                      </button>
                    )}
                    {order.payment_id && (
                      <span className="text-muted text-xs">
                        ID: {order.payment_id}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
