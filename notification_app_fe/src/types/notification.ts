export type NotificationType = "placement" | "result" | "event";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface NotificationsApiResponse {
  notifications?: Notification[];
}
