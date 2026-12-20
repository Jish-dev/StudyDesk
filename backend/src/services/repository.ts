import { Workspace } from "../models/workspace.js";
import { workspaceSchema, type WorkspaceData } from "../models/validation.js";
import { initial } from "./plan.js";
import { HttpError } from "../utils/http.js";
export async function getWorkspace(
  owner: string,
  name: string,
  start: string,
): Promise<{ data: WorkspaceData; revision: number }> {
  const row = await Workspace.findOne({ owner }).lean();
  if (row) return { data: row.data, revision: row.revision };
  const data = workspaceSchema.parse(initial(name, start));
  const result = await Workspace.findOneAndUpdate(
    { owner },
    { $setOnInsert: { owner, data, revision: 0 } },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  if (!result) throw new HttpError(503, "Could not initialize your planner.");
  return { data: result.data, revision: result.revision };
}
export async function persist(
  owner: string,
  revision: number,
  values: unknown,
) {
  const data = workspaceSchema.parse(values);
  const write = await Workspace.updateOne(
    { owner, revision },
    { $set: { data }, $inc: { revision: 1 } },
    { runValidators: true },
  );
  if (!write.matchedCount)
    throw new HttpError(
      409,
      "Another tab changed the plan. Export your edits, then refresh.",
    );
  return revision + 1;
}
