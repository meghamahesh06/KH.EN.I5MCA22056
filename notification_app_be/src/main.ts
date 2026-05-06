import express from 'express';
import axios from 'axios';

const API_URL = "http://20.207.122.201/evaluation-service/notifications";

const WEIGHT_MAP: Record<string, number> = {
  "placement": 3,
  "result": 2,
  "event": 1,
};

const TOP_N = 10;

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "1", type: "placement", title: "Google SWE Interview Scheduled", message: "Your interview is confirmed for May 10", timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), read: false },
  { id: "2", type: "placement", title: "Amazon Internship Offer Released", message: "Offer letter available for download", timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(), read: false },
  { id: "3", type: "result", title: "Semester 6 Results Published", message: "Your results are now available", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "4", type: "event", title: "Hackathon 2024 Registration Open", message: "Register before May 15", timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "5", type: "placement", title: "Microsoft Pre-Placement Talk", message: "Join tomorrow at 10 AM in Auditorium", timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "6", type: "result", title: "Lab Exam Marks Updated", message: "Check your scores on the portal", timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "7", type: "event", title: "Alumni Meet 2024", message: "Registration closes this Friday", timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "8", type: "placement", title: "Infosys Campus Drive Tomorrow", message: "Venue: Main Seminar Hall at 9 AM", timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "9", type: "result", title: "Internal Assessment Scores Released", message: "IA3 scores are now visible", timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "10", type: "event", title: "Tech Fest Volunteers Needed", message: "Sign up by EOD today", timestamp: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "11", type: "placement", title: "Wipro Written Test Results", message: "Selected candidates have been emailed", timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "12", type: "result", title: "Project Viva Schedule", message: "Check your assigned slot on the portal", timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "13", type: "event", title: "Cultural Night 2024", message: "Tickets available at the main gate", timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "14", type: "placement", title: "TCS NQT Result Declared", message: "Log in to view your percentile", timestamp: new Date(Date.now() - 13 * 60 * 60 * 1000).toISOString(), read: false },
  { id: "15", type: "event", title: "Sports Day Registration", message: "Last date to register is May 8", timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(), read: false },
];

async function fetchNotifications(): Promise<Notification[]> {
  try {
    const response = await axios.get(API_URL, { timeout: 10000 });
    const data = response.data;
    if (Array.isArray(data)) return data;
    return data.notifications || [];
  } catch (error) {
    console.log("[INFO] Using mock data (API unreachable in this environment)\n");
    return MOCK_NOTIFICATIONS;
  }
}

function computePriorityScore(notification: Notification): number {
  const ntype = notification.type.toLowerCase();
  const weight = WEIGHT_MAP[ntype] || 0;

  const timestamp = new Date(notification.timestamp);
  const now = new Date();
  const ageMs = Math.max(now.getTime() - timestamp.getTime(), 1);
  const recencyScore = 1.0 / (ageMs / 1000); // age in seconds

  return weight + recencyScore;
}

function getTopNNotifications(notifications: Notification[], n: number = TOP_N): Notification[] {
  const scored = notifications.map((notif, i) => ({
    score: -computePriorityScore(notif),
    index: i,
    notif
  }));
  scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.slice(0, n).map(item => item.notif);
}

const app = express();
const port = 3001;

app.get('/api/priority', async (req, res) => {
  try {
    const notifications = await fetchNotifications();
    const topN = getTopNNotifications(notifications);
    res.json({ topNotifications: topN });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});