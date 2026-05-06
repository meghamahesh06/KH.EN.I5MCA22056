"use client";

import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Typography,
} from "@mui/material";
import {
  BusinessCenter as PlacementIcon,
  EmojiEvents as ResultIcon,
  Event as EventIcon,
} from "@mui/icons-material";
import { Notification, NotificationType } from "@/types/notification";

const TYPE_CONFIG: Record<
  NotificationType,
  { color: "primary" | "success" | "warning"; icon: React.ReactNode; label: string; bg: string }
> = {
  placement: {
    color: "primary",
    icon: <PlacementIcon fontSize="small" />,
    label: "Placement",
    bg: "#e8eaf6",
  },
  result: {
    color: "success",
    icon: <ResultIcon fontSize="small" />,
    label: "Result",
    bg: "#e8f5e9",
  },
  event: {
    color: "warning",
    icon: <EventIcon fontSize="small" />,
    label: "Event",
    bg: "#fff8e1",
  },
};

function timeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface Props {
  notification: Notification;
  onMarkRead?: (id: string) => void;
  priorityScore?: number;
}

export default function NotificationCard({ notification, onMarkRead, priorityScore }: Props) {
  const config = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.event;

  return (
    <Card
      onClick={() => onMarkRead?.(notification.id)}
      sx={{
        mb: 1.5,
        cursor: onMarkRead ? "pointer" : "default",
        borderLeft: notification.read ? "none" : `4px solid`,
        borderLeftColor: notification.read ? "transparent" : `${config.color}.main`,
        opacity: notification.read ? 0.75 : 1,
        transition: "all 0.2s ease",
        "&:hover": onMarkRead
          ? { transform: "translateY(-1px)", boxShadow: "0 6px 20px rgba(0,0,0,0.12)" }
          : {},
      }}
    >
      <CardContent sx={{ display: "flex", gap: 2, alignItems: "flex-start", py: "12px !important" }}>
        <Avatar sx={{ bgcolor: config.bg, width: 40, height: 40, flexShrink: 0 }}>
          <Box sx={{ color: `${config.color}.main` }}>{config.icon}</Box>
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
            <Typography variant="subtitle2" fontWeight={notification.read ? 400 : 700} noWrap>
              {notification.title}
            </Typography>
            {!notification.read && (
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: "secondary.main",
                  flexShrink: 0,
                }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {notification.message}
          </Typography>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <Chip
              label={config.label}
              color={config.color}
              size="small"
              variant="outlined"
              icon={<Box sx={{ display: "flex", color: `${config.color}.main` }}>{config.icon}</Box>}
            />
            <Typography variant="caption" color="text.disabled">
              {timeAgo(notification.timestamp)}
            </Typography>
            {priorityScore !== undefined && (
              <Chip
                label={`Score: ${priorityScore.toFixed(4)}`}
                size="small"
                sx={{ bgcolor: "#f3e5f5", color: "#7b1fa2", fontSize: "0.65rem" }}
              />
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
