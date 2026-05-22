export type NotificationItem = {
  id: string;
  type: string;
  stage?: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  orderId?: string | null;
  order?: { orderId: string; status?: string } | null;
};

export type NotificationsResponse = {
  data: NotificationItem[];
  unreadCount: number;
};
