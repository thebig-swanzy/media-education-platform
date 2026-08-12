import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/db/prisma";

/**
 * Keeps our User table in sync with Clerk. Configure this URL as a
 * webhook endpoint in the Clerk dashboard, subscribed to
 * user.created / user.updated / user.deleted.
 */
export async function POST(req: Request) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const body = await req.text();
  const webhook = new Webhook(webhookSecret);

  let event: any;
  try {
    event = webhook.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
  } catch (err) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const { type, data } = event;

  switch (type) {
    case "user.created":
    case "user.updated": {
      const email = data.email_addresses?.[0]?.email_address ?? `${data.id}@unknown.local`;
      const name = [data.first_name, data.last_name].filter(Boolean).join(" ") || "New Student";

      await prisma.user.upsert({
        where: { authProviderId: data.id },
        create: {
          authProviderId: data.id,
          email,
          name,
          avatarUrl: data.image_url ?? null,
        },
        update: {
          email,
          name,
          avatarUrl: data.image_url ?? null,
        },
      });
      break;
    }
    case "user.deleted": {
      await prisma.user.deleteMany({ where: { authProviderId: data.id } });
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
