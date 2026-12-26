import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { currentBoardMessage, newerBoard, type BoardMessage } from "@/lib/whatsNew/board";
import { heraldDay } from "@/lib/whatsNew/opens";

/**
 * The board message readers see, and where it came from.
 *
 * Same shape as lib/whatsNew/notes.ts: the live row when the board_messages
 * table answers and its newest is not older than the committed
 * data/changelog/board.json's, the file otherwise (newerBoard). The table
 * may not exist (the migration ships NOT SIGNED OFF), the build machine for the
 * native export has no service role key, and neither case may reach a reader
 * as anything but the file.
 *
 * Neither is shown before its own date (./board.ts, boardIsDue): a message
 * dated ahead waits, and the one before it is read meanwhile.
 */

export type BoardRow = {
  id: string;
  week: string;
  date: string;
  eyebrow: string;
  headline: string;
  body: string[];
  status: "draft" | "published";
  published_at: string | null;
  updated_at: string;
  updated_by_email: string | null;
};

export const BOARD_COLUMNS =
  "id, week, date, eyebrow, headline, body, status, published_at, updated_at, updated_by_email";

export function boardRowToMessage(r: BoardRow): BoardMessage {
  return {
    week: r.week,
    date: r.date,
    eyebrow: r.eyebrow,
    headline: r.headline,
    body: Array.isArray(r.body) ? r.body.map(String) : [],
  };
}

export async function getBoardMessage(now: number = Date.now()): Promise<{
  message: BoardMessage | undefined;
  fromFallback: boolean;
}> {
  const own = currentBoardMessage(now);
  const fallback = { message: own, fromFallback: true };
  try {
    const supa = createAdminClient();
    const { data, error } = await supa
      .from("board_messages")
      .select(BOARD_COLUMNS)
      .eq("status", "published")
      .lte("date", heraldDay(now))
      .order("date", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) return fallback;
    // The newer of the table's and the release's file (lib/whatsNew/board.ts, newerBoard).
    const shown = newerBoard(boardRowToMessage(data as BoardRow), own);
    return { message: shown.message ?? undefined, fromFallback: shown.from !== "table" };
  } catch {
    return fallback;
  }
}
