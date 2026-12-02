import { getDB, Topic } from "../../utils";

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/topics/[id]">,
) {
  const { id } = await ctx.params;
  const db = await getDB();
  await db.collection<Topic>("topics").deleteOne({ _id: id });
  return Response.json({});
}
