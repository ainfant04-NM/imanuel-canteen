import "server-only";

import { db } from "@/src/prisma/db";
import { getFirebaseMessaging, isPushConfigured } from "@/lib/firebase-admin";
import { formatINR } from "@/lib/format";

export type PushResult = {
  configured: boolean;
  created: number;
  sent: number;
  failed: number;
  devices: number;
  reason?: string;
};

type NotificationInput = {
  dedupeKey: string;
  title: string;
  body: string;
  orderId?: number;
  url?: string;
};

async function adminUsersWithTokens() {
  const users = await db.orm.public.User
    .select("id", "name", "role")
    .include("pushTokens", (tokens) =>
      tokens.select("id", "token", "platform"),
    )
    .all();
  return users.filter((user) => user.role === "ADMIN");
}

export async function notifyAdmins(input: NotificationInput): Promise<PushResult> {
  const configured = isPushConfigured();
  const admins = await adminUsersWithTokens();

  if (admins.length === 0) {
    return {
      configured,
      created: 0,
      sent: 0,
      failed: 0,
      devices: 0,
      reason: "No admin account found.",
    };
  }

  let created = 0;
  for (const admin of admins) {
    const dedupeKey = `${input.dedupeKey}:admin:${admin.id}`;
    const existing = await db.orm.public.Notification
      .where((notification) => notification.dedupeKey.eq(dedupeKey))
      .first();
    if (existing) continue;

    try {
      await db.orm.public.Notification.create({
        userId: admin.id,
        orderId: input.orderId ?? null,
        dedupeKey,
        title: input.title,
        body: input.body,
        url: input.url ?? null,
      });
      created += 1;
    } catch (error) {
      // A concurrent request may have won the unique dedupe key. That is
      // exactly the duplicate-send protection we want.
      console.warn("Notification record skipped", error);
    }
  }

  if (created === 0) {
    return {
      configured,
      created: 0,
      sent: 0,
      failed: 0,
      devices: 0,
      reason: "Already recorded; duplicate push suppressed.",
    };
  }

  if (!configured) {
    return {
      configured: false,
      created,
      sent: 0,
      failed: 0,
      devices: 0,
      reason:
        "Firebase Admin credentials are not configured. Notification history was saved, but no device push was sent.",
    };
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return {
      configured: false,
      created,
      sent: 0,
      failed: 0,
      devices: 0,
      reason: "Firebase Admin could not initialise. Check the server credentials.",
    };
  }

  const tokens = admins.flatMap((admin) => admin.pushTokens.map((token) => token.token));
  const uniqueTokens = [...new Set(tokens)];

  if (uniqueTokens.length === 0) {
    return {
      configured: true,
      created,
      sent: 0,
      failed: 0,
      devices: 0,
      reason: "No admin device has registered for push yet.",
    };
  }

  try {
    const response = await messaging.sendEachForMulticast({
      tokens: uniqueTokens,
      notification: { title: input.title, body: input.body },
      data: {
        type: "order",
        orderId: input.orderId ? String(input.orderId) : "",
        url: input.url ?? "/admin",
      },
      android: {
        priority: "high",
        notification: {
          channelId: "orders",
          icon: "ic_stat_imanuel",
          color: "#174B35",
          sound: "default",
          defaultVibrateTimings: true,
        },
      },
    });

    const invalid: string[] = [];
    response.responses.forEach((result, index) => {
      if (result.success) return;
      const code = result.error?.code ?? "";
      if (
        code === "messaging/registration-token-not-registered" ||
        code === "messaging/invalid-registration-token" ||
        code === "messaging/invalid-argument"
      ) {
        invalid.push(uniqueTokens[index]);
      }
    });

    for (const token of invalid) {
      await db.orm.public.PushToken
        .where((row) => row.token.eq(token))
        .delete();
    }

    return {
      configured: true,
      created,
      sent: response.successCount,
      failed: response.failureCount,
      devices: uniqueTokens.length,
    };
  } catch (error) {
    console.error("FCM multicast failed", error);
    return {
      configured: true,
      created,
      sent: 0,
      failed: uniqueTokens.length,
      devices: uniqueTokens.length,
      reason: "Firebase accepted the setup but the multicast request failed.",
    };
  }
}

export async function notifyNewOrder(order: {
  id: number;
  code: string;
  total: number;
  studentName: string;
  rollNo: string;
  itemCount: number;
}): Promise<PushResult> {
  return notifyAdmins({
    dedupeKey: `order:${order.id}:created`,
    title: `New order #${order.code}`,
    body: `${order.studentName} (${order.rollNo}) · ${order.itemCount} item${
      order.itemCount === 1 ? "" : "s"
    } · ${formatINR(order.total)}`,
    orderId: order.id,
    url: `/admin/orders/${order.id}`,
  });
}

export async function sendTestNotification(adminUserId: number): Promise<PushResult> {
  const configured = isPushConfigured();
  const admin = await db.orm.public.User
    .select("id", "name", "role")
    .where((user) => user.id.eq(adminUserId))
    .include("pushTokens", (tokens) => tokens.select("token"))
    .first();

  if (!admin || admin.role !== "ADMIN") {
    return {
      configured,
      created: 0,
      sent: 0,
      failed: 0,
      devices: 0,
      reason: "Admin account not found.",
    };
  }

  const result = await notifyAdmins({
    dedupeKey: `test-push:${admin.id}:${Date.now()}`,
    title: "Imanuel Canteen test notification",
    body: "Push delivery is working. Tap to open the live order board.",
    url: "/admin/orders",
  });

  if (!configured) {
    return {
      ...result,
      reason:
        result.reason ??
        "Test record saved. Add Firebase Admin credentials to send it to a device.",
    };
  }

  return result;
}
