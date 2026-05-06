import { Notification } from "@/types/notification";

const API_BASE = "http://20.207.122.201/evaluation-service/notifications";

export async function fetchNotifications(params?: {
  type?: string;
  limit?: number;
}): Promise<Notification[]> {
  const url = new URL(API_BASE);
  if (params?.type) url.searchParams.set("type", params.type);
  if (params?.limit) url.searchParams.set("limit", String(params.limit));

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error(`API error: ${res.status}`);

  const data = await res.json();
  if (Array.isArray(data)) return data;
  return data.notifications ?? [];
}
