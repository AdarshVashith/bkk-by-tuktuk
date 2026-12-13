import {settings} from "@/features/beta/server";
import { success, failure, ApiError } from "@/lib/api";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const {slug}=await params; const experience=(await settings()).tours.find(t=>t.slug===slug);
    if (!experience)
      throw new ApiError(404, "NOT_FOUND", "Experience not found.");
    return success(experience);
  } catch (e) {
    return failure(e);
  }
}
