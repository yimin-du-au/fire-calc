import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Missing email" }, { status: 400 });
    }

    // Look up customer by email
    const customers = await stripe.customers.list({
      email: email.trim().toLowerCase(),
      limit: 1,
    });

    if (customers.data.length === 0) {
      return NextResponse.json({ verified: false });
    }

    const customer = customers.data[0];

    // Check for successful one-time payment
    const sessions = await stripe.checkout.sessions.list({
      customer: customer.id,
      limit: 20,
    });

    const paidSession = sessions.data.find(
      (s) => s.payment_status === "paid" && s.mode === "payment"
    );

    if (paidSession) {
      return NextResponse.json({
        verified: true,
        customerId: customer.id,
      });
    }

    return NextResponse.json({ verified: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
