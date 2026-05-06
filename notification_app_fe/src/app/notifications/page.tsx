"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { Refresh as RefreshIcon } from "@mui/icons-material";
import { Notification, NotificationType } from "@/types/notification";
import { fetchNotifications } from "@/lib/api";
import NotificationCard from "@/components/NotificationCard";

const FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "placement", label: "Placement" },
  { value: "result", label: "Result" },
  { value: "event", label: "Event" },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (e) {
      setError("Failed to load notifications. Check that the API is reachable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [load]);

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => new Set([...prev, id]));
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const filtered = useMemo(() => {
    return notifications
      .filter((n) => typeFilter === "all" || n.type === typeFilter)
      .filter((n) => tab === "all" || !n.read);
  }, [notifications, typeFilter, tab]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            All Notifications
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount} unread of {notifications.length} total
          </Typography>
        </Box>
        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          onClick={load}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          <Tab value="all" label="All" />
          <Tab value="unread" label={`Unread (${unreadCount})`} />
        </Tabs>

        <FormControl size="small" sx={{ minWidth: 150, ml: "auto" }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={typeFilter}
            label="Filter by Type"
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {FILTER_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && filtered.length === 0 && (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography color="text.secondary">No notifications found.</Typography>
        </Box>
      )}

      {!loading &&
        filtered.map((notification) => (
          <NotificationCard
            key={notification.id}
            notification={notification}
            onMarkRead={markRead}
          />
        ))}
    </Box>
  );
}
