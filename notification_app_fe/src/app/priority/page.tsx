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
  Slider,
  Typography,
} from "@mui/material";
import { Star as StarIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import { Notification } from "@/types/notification";
import { fetchNotifications } from "@/lib/api";
import { computePriorityScore, getTopNNotifications } from "@/lib/priority";
import NotificationCard from "@/components/NotificationCard";

const TYPE_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "placement", label: "Placement" },
  { value: "result", label: "Result" },
  { value: "event", label: "Event" },
];

export default function PriorityPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topN, setTopN] = useState(10);
  const [typeFilter, setTypeFilter] = useState("all");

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
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const priorityNotifications = useMemo(() => {
    const unread = notifications.filter((n) => !n.read);
    const filtered =
      typeFilter === "all" ? unread : unread.filter((n) => n.type === typeFilter);
    return getTopNNotifications(filtered, topN);
  }, [notifications, topN, typeFilter]);

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
        <StarIcon sx={{ color: "secondary.main", fontSize: 28 }} />
        <Typography variant="h5" fontWeight={700}>
          Priority Inbox
        </Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Top {topN} unread notifications ranked by type weight (placement &gt; result &gt; event) and recency.
      </Typography>

      <Box
        sx={{
          display: "flex",
          gap: 3,
          mb: 3,
          p: 2.5,
          bgcolor: "background.paper",
          borderRadius: 3,
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="body2" fontWeight={600} gutterBottom>
            Show top N notifications: {topN}
          </Typography>
          <Slider
            value={topN}
            onChange={(_, v) => setTopN(v as number)}
            min={5}
            max={25}
            step={5}
            marks={[
              { value: 5, label: "5" },
              { value: 10, label: "10" },
              { value: 15, label: "15" },
              { value: 20, label: "20" },
              { value: 25, label: "25" },
            ]}
            color="secondary"
          />
        </Box>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={typeFilter}
            label="Filter by Type"
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {TYPE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          color="secondary"
          onClick={load}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress color="secondary" />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && priorityNotifications.length === 0 && (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography color="text.secondary">No unread notifications found.</Typography>
        </Box>
      )}

      {!loading &&
        priorityNotifications.map((notification, index) => (
          <Box key={notification.id} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
            <Box
              sx={{
                minWidth: 28,
                height: 28,
                borderRadius: "50%",
                bgcolor: index < 3 ? "secondary.main" : "grey.200",
                color: index < 3 ? "white" : "text.secondary",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                fontWeight: 700,
                mt: 1.5,
                flexShrink: 0,
              }}
            >
              {index + 1}
            </Box>
            <Box sx={{ flex: 1 }}>
              <NotificationCard
                notification={notification}
                onMarkRead={markRead}
                priorityScore={computePriorityScore(notification)}
              />
            </Box>
          </Box>
        ))}
    </Box>
  );
}
