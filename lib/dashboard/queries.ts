import { prisma } from "@/lib/db/prisma";
import type { FavoriteType, ProgressStatus } from "@prisma/client";

/**
 * Everything the dashboard overview page needs, fetched in parallel.
 * Kept as one function so the page stays a simple await + render —
 * pull individual pieces out into their own functions if other pages
 * (e.g. a dedicated "my courses" view) need just one slice of this.
 */
export async function getDashboardOverview(userId: string) {
  const [enrollments, continueWatching, favorites, certificates] =
    await Promise.all([
      prisma.enrollment.findMany({
        where: { userId },
        include: {
          course: {
            include: {
              lessons: { select: { id: true }, orderBy: { order: "asc" } },
            },
          },
        },
        orderBy: { enrolledAt: "desc" },
      }),
      getContinueWatching(userId),
      prisma.favorite.findMany({
        where: { userId },
        include: { course: true, lesson: true, tutorial: true, resource: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.certificate.findMany({
        where: { userId },
        include: { course: true },
        orderBy: { issuedAt: "desc" },
      }),
    ]);

  const enrollmentsWithProgress = await Promise.all(
    enrollments.map(async (enrollment) => {
      const completedCount = await prisma.lessonProgress.count({
        where: {
          userId,
          status: "COMPLETED",
          lesson: { courseId: enrollment.courseId },
        },
      });
      const totalLessons = enrollment.course.lessons.length;
      return {
        ...enrollment,
        progressPercent:
          totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
        completedCount,
        totalLessons,
      };
    })
  );

  return { enrollments: enrollmentsWithProgress, continueWatching, favorites, certificates };
}

/** Most recently touched, not-yet-completed lessons — powers "Continue Watching". */
export async function getContinueWatching(userId: string, take = 5) {
  return prisma.lessonProgress.findMany({
    where: { userId, status: { in: ["IN_PROGRESS"] } },
    include: { lesson: { include: { course: true } } },
    orderBy: { updatedAt: "desc" },
    take,
  });
}

export async function upsertLessonProgress(
  userId: string,
  lessonId: string,
  status: ProgressStatus,
  lastPositionSeconds: number
) {
  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, status, lastPositionSeconds },
    update: { status, lastPositionSeconds },
  });

  if (status === "COMPLETED") {
    await maybeIssueCertificate(userId, lessonId);
  }

  return progress;
}

/** Issues a certificate the moment every lesson in a course is completed. */
async function maybeIssueCertificate(userId: string, lessonId: string) {
  const lesson = await prisma.lesson.findUniqueOrThrow({
    where: { id: lessonId },
    select: { courseId: true },
  });

  const [totalLessons, completedLessons, existingCertificate] = await Promise.all([
    prisma.lesson.count({ where: { courseId: lesson.courseId } }),
    prisma.lessonProgress.count({
      where: { userId, status: "COMPLETED", lesson: { courseId: lesson.courseId } },
    }),
    prisma.certificate.findUnique({
      where: { userId_courseId: { userId, courseId: lesson.courseId } },
    }),
  ]);

  if (existingCertificate || totalLessons === 0 || completedLessons < totalLessons) {
    return;
  }

  await prisma.certificate.create({
    data: {
      userId,
      courseId: lesson.courseId,
      // TODO: replace with a real generated PDF (e.g. via a serverless
      // function using pdf-lib) uploaded to Cloudinary/Supabase Storage.
      certificateUrl: `/api/dashboard/certificates/${userId}-${lesson.courseId}/placeholder.pdf`,
    },
  });

  await prisma.enrollment.updateMany({
    where: { userId, courseId: lesson.courseId },
    data: { status: "COMPLETED" },
  });
}

export async function toggleFavorite(
  userId: string,
  contentType: FavoriteType,
  contentId: string
) {
  const field =
    contentType === "COURSE"
      ? "courseId"
      : contentType === "LESSON"
        ? "lessonId"
        : contentType === "TUTORIAL"
          ? "tutorialId"
          : "resourceId";

  const existing = await prisma.favorite.findFirst({
    where: { userId, contentType, [field]: contentId },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return { favorited: false };
  }

  await prisma.favorite.create({
    data: { userId, contentType, [field]: contentId },
  });
  return { favorited: true };
}
