import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { collections } from "@/lib/db/collections";

/*
 * Sermon and event dates are stored as wall-clock values in UTC: a 6:30 PM event is saved as 18:30Z.
 * The public site formats them in UTC too, so the church's local times show exactly as entered.
 */

export const MAX_SERMONS_LISTED = 200;
export const MAX_EVENTS_LISTED = 200;

export interface SermonRow {
  id: string;
  title: string;
  speaker: string;
  series: string | null;
  /** YYYY-MM-DD */
  date: string;
  videoUrl: string | null;
  notes: string | null;
}

export interface EventRow {
  id: string;
  title: string;
  description: string | null;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 24-hour */
  time: string;
  location: string | null;
  category: string;
  /** True once the event's start time has passed. */
  past: boolean;
}

export interface SermonInput {
  title: string;
  speaker: string;
  series: string | null;
  date: string;
  videoUrl: string | null;
  notes: string | null;
}

export interface EventInput {
  title: string;
  description: string | null;
  date: string;
  time: string;
  location: string | null;
  category: string;
}

/** Wall-clock "now" in Lagos, expressed the same way event dates are stored. */
function nowAsWallClock() {
  return new Date(Date.now() + 60 * 60 * 1000);
}

const isoDate = (date: Date) => date.toISOString().slice(0, 10);
const isoTime = (date: Date) => date.toISOString().slice(11, 16);

export async function listSermons(siteId: string): Promise<SermonRow[]> {
  const snapshot = await collections.sermons(siteId).orderBy("date", "desc").limit(MAX_SERMONS_LISTED).get();
  return snapshot.docs.map((doc) => {
    const sermon = doc.data();
    return {
      id: doc.id,
      title: sermon.title,
      speaker: sermon.speaker,
      series: sermon.series,
      date: isoDate(sermon.date.toDate()),
      videoUrl: sermon.videoUrl,
      notes: sermon.notes,
    };
  });
}

export async function listEvents(siteId: string): Promise<EventRow[]> {
  const snapshot = await collections.events(siteId).orderBy("startDate", "asc").limit(MAX_EVENTS_LISTED).get();
  const now = nowAsWallClock().getTime();
  return snapshot.docs.map((doc) => {
    const event = doc.data();
    const start = event.startDate.toDate();
    return {
      id: doc.id,
      title: event.title,
      description: event.description,
      date: isoDate(start),
      time: isoTime(start),
      location: event.location,
      category: event.category,
      past: start.getTime() < now,
    };
  });
}

export async function saveSermon(siteId: string, id: string | null, input: SermonInput) {
  const now = Timestamp.now();
  const fields = { ...input, date: Timestamp.fromDate(new Date(`${input.date}T00:00:00Z`)), audioUrl: null, updatedAt: now };
  if (id) {
    const ref = collections.sermons(siteId).doc(id);
    if (!(await ref.get()).exists) return false;
    await ref.update(fields);
  } else {
    await collections.sermons(siteId).add({ ...fields, createdAt: now });
  }
  return true;
}

export async function saveEvent(siteId: string, id: string | null, input: EventInput) {
  const now = Timestamp.now();
  const { date, time, ...rest } = input;
  const fields = { ...rest, startDate: Timestamp.fromDate(new Date(`${date}T${time}:00Z`)), endDate: null, recurrenceRule: null, updatedAt: now };
  if (id) {
    const ref = collections.events(siteId).doc(id);
    if (!(await ref.get()).exists) return false;
    await ref.update(fields);
  } else {
    await collections.events(siteId).add({ ...fields, createdAt: now });
  }
  return true;
}

export async function deleteSermon(siteId: string, id: string) {
  await collections.sermons(siteId).doc(id).delete();
}

export async function deleteEvent(siteId: string, id: string) {
  await collections.events(siteId).doc(id).delete();
}

/** Counts and the next few items for the dashboard overview. */
export async function loadContentSummary(siteId: string) {
  const upcoming = collections.events(siteId).where("startDate", ">=", Timestamp.fromDate(nowAsWallClock()));
  const [sermonCount, upcomingCount, recentSermons, nextEvents] = await Promise.all([
    collections.sermons(siteId).count().get(),
    upcoming.count().get(),
    collections.sermons(siteId).orderBy("date", "desc").limit(4).get(),
    upcoming.orderBy("startDate").limit(3).get(),
  ]);
  return {
    sermonCount: sermonCount.data().count,
    upcomingEventCount: upcomingCount.data().count,
    recentSermons: recentSermons.docs.map((doc) => {
      const sermon = doc.data();
      return { id: doc.id, title: sermon.title, speaker: sermon.speaker, date: isoDate(sermon.date.toDate()) };
    }),
    nextEvents: nextEvents.docs.map((doc) => {
      const event = doc.data();
      const start = event.startDate.toDate();
      return { id: doc.id, title: event.title, date: isoDate(start), time: isoTime(start), location: event.location };
    }),
  };
}
