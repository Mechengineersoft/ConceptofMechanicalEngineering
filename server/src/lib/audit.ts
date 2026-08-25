import { db, schema } from "../db/index.js";

export async function logAudit(adminId: number | undefined, action: string, resource: string, resourceId?: number) {
  try {
    await db.insert(schema.auditLogs).values({
      adminId: adminId ?? null as unknown as number,
      action,
      resource,
      resourceId: resourceId ?? null as unknown as number,
    });
  } catch (e) {
    console.error("[audit log failed]", e);
  }
}
