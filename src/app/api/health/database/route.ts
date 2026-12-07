import { connection } from "next/server";
import { getDb } from "@/lib/firebase";

export async function GET() {
  await connection();

  try {
    // A single document read proves credentials and connectivity; the document need not exist.
    await getDb().collection("_health").doc("ping").get();
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error(
      "Firestore health check failed:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return Response.json(
      { status: "error", database: "unavailable" },
      { status: 503 },
    );
  }
}
