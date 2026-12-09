import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { makeOrderId } from "@/lib/order";

// Public by design: guests reserve a reference; no customer data is sent or returned.
export const reserveOrderReference = createServerFn({ method: "POST" })
  .inputValidator(z.object({ requestToken: z.string().uuid() }))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Order numbering is unavailable. Please try again shortly.");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data: number, error } = await client.rpc("reserve_order_reference", { p_request_token: data.requestToken });
    if (error || number == null) throw new Error("Could not reserve your order number. Please try again.");
    return { orderId: makeOrderId(Number(number)) };
  });