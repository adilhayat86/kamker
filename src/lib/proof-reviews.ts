import { supabase } from "@/lib/supabase";

/**
 * True when a proof for the same payment is already waiting for admin review.
 * Used to stop repeated taps or retries from filing the same receipt several
 * times. Fails open on a lookup error so a real payment is never blocked.
 */
export async function hasPendingProofReview(
  reviewType: string,
  relatedId: string,
) {
  if (!supabase) {
    return false;
  }

  const { data, error } = await supabase
    .from("proof_reviews")
    .select("id")
    .eq("review_type", reviewType)
    .eq("related_id", relatedId)
    .eq("audit_status", "unchecked")
    .limit(1);

  if (error) {
    console.error("Failed to check for a pending proof review", error);
    return false;
  }

  return (data?.length ?? 0) > 0;
}
