import { Notification } from "@/types/notification";

const WEIGHT_MAP: Record<string, number> = {
  placement: 3,
  result: 2,
  event: 1,
};

export function computePriorityScore(notification: Notification): number {
  const weight = WEIGHT_MAP[notification.type.toLowerCase()] ?? 0;
  const ageMs = Math.max(Date.now() - new Date(notification.timestamp).getTime(), 1);
  const recencyScore = 1000 / ageMs;
  return weight + recencyScore;
}

export function getTopNNotifications(notifications: Notification[], n: number): Notification[] {
  return [...notifications]
    .sort((a, b) => computePriorityScore(b) - computePriorityScore(a))
    .slice(0, n);
}
