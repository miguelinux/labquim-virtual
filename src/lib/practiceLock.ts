import { db } from "@/lib/db";

/**
 * Determina si una práctica está bloqueada para un alumno según el
 * calendario configurado por su profesor (GroupPractice: enabled +
 * ventana opensAt/closesAt). Se usa en servidor para cerrar cualquier
 * vía de acceso a prácticas deshabilitadas (incluida la de reportes).
 */
export async function isPracticeLockedForStudent(
  userId: string,
  practiceId: number
): Promise<boolean> {
  const student = await db.user.findUnique({
    where: { id: userId },
    select: { group: true },
  });
  if (!student?.group) return false;

  const group = await db.group.findUnique({ where: { name: student.group } });
  if (!group) return false;

  const a = await db.groupPractice.findUnique({
    where: { groupId_practiceId: { groupId: group.id, practiceId } },
  });
  if (!a) return false;

  const now = Date.now();
  return (
    !a.enabled ||
    (a.opensAt !== null && now < a.opensAt.getTime()) ||
    (a.closesAt !== null && now > a.closesAt.getTime())
  );
}
