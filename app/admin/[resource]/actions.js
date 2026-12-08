"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { deleteDocument, saveDocument } from "@/lib/admin/crud";
import { getResource } from "@/lib/admin/resources";

/**
 * Content mutations for every collection.
 *
 * requireAdmin(), not requireSession(): the brief restricts `staff` to viewing
 * enquiries and changing their status. Hiding the navigation links from staff
 * is a courtesy; this is the boundary that actually enforces it, and it runs
 * on the server where the client cannot reach it.
 */

/**
 * Refresh the public site after a content change.
 *
 * The whole site, from the root layout down. The earlier per-section list
 * called revalidatePath("/packages", "layout") and so on, but "layout" only
 * matches a layout.js AT that path, and none of those sections has one - so
 * a save cleared nothing and edits appeared only when the 10-minute cache ran
 * out. Content touches many pages at once anyway (a package shows on the
 * homepage, its destination, the departures calendar, the sitemap), and
 * marking the site stale costs nothing: each page is rebuilt on its next
 * visit, not all at once.
 */
function revalidateFor(resourceKey) {
  revalidatePath("/", "layout");
  revalidatePath(`/admin/${resourceKey}/`);
  revalidatePath("/admin/");
}

export async function saveResource(resourceKey, id, values) {
  await requireAdmin();

  const resource = getResource(resourceKey);
  if (!resource) return { ok: false, error: "Unknown content type." };

  const result = await saveDocument(resourceKey, id, values);
  if (result.ok) revalidateFor(resourceKey);
  return result;
}

export async function deleteResource(resourceKey, id) {
  await requireAdmin();

  const resource = getResource(resourceKey);
  if (!resource) return { ok: false, error: "Unknown content type." };

  const result = await deleteDocument(resourceKey, id);
  if (result.ok) revalidateFor(resourceKey);
  return result;
}
