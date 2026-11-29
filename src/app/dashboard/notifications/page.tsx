"use client";

import { PageFrame } from "@/components/trust/PageFrame";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListCard } from "@/components/ui/ListCard";
import { useAccount } from "@/components/use-account";
import { notesFor } from "@/lib/bank";
import { formatDate } from "@/lib/format";
import { AlertSubscribeCard } from "./alert-subscribe";

export default function NotificationsPage() {
  const { state, user } = useAccount();
  if (!state || !user) return <div className="app-hold" />;

  const items = notesFor(state, user.id);

  return (
    <PageFrame title="Alerts" subtitle="Account notifications" wide>
      <AlertSubscribeCard userId={user.id} />
      {items.length === 0 ? (
        <EmptyState title="No alerts" description="Notifications about your account appear here." />
      ) : (
        <ul className="stagger-list space-y-3">
          {items.map((note) => (
            <ListCard key={note.id}>
              <p className="font-semibold text-foreground">{note.title}</p>
              <p className="mt-1 text-sm text-trust-muted">{note.body}</p>
              <p className="trust-caption mt-2">{formatDate(note.at)}</p>
            </ListCard>
          ))}
        </ul>
      )}
    </PageFrame>
  );
}