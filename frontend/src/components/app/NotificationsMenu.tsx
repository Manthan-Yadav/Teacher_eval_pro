import { useState, useEffect } from "react";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { useNavigate } from "react-router";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function NotificationsMenu() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchNotifications = async () => {
    try {
      const [listRes, countRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/notifications/unread-count'),
      ]);
      setNotifications(listRes.data);
      setUnreadCount(countRes.data.count);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(92vw,360px)]">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            {unreadCount > 0 ? (
              <BellRing className="size-3.5" />
            ) : (
              <Bell className="size-3.5" />
            )}
            Notifications
          </span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2 text-xs text-muted-foreground"
              onClick={handleMarkAllRead}
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-[320px] overflow-y-auto">
          {loading ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Loading…
            </p>
          ) : notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You're all caught up.
            </p>
          ) : (
            notifications.slice(0, 8).map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => navigate("/app/notifications")}
                className={cn(
                  "flex w-full flex-col gap-0.5 border-b px-4 py-3 text-left transition-colors last:border-0 hover:bg-accent/60",
                  !n.read && "bg-primary/[0.03]",
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-[13px] font-medium",
                      n.read ? "text-foreground/80" : "text-foreground",
                    )}
                  >
                    {n.title}
                  </span>
                  {!n.read && (
                    <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                  )}
                </span>
                <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {n.message}
                </span>
                <span className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground/70">
                  {relativeTime(new Date(n.createdAt).getTime())}
                </span>
              </button>
            ))
          )}
        </div>
        <DropdownMenuSeparator />
        <button
          type="button"
          onClick={() => navigate("/app/notifications")}
          className="w-full px-4 py-2.5 text-center text-xs font-medium text-primary transition-colors hover:bg-accent/60"
        >
          View all notifications
        </button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
