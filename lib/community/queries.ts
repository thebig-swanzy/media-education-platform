import { prisma } from "@/lib/db/prisma";

// ---- Forum ---------------------------------------------------------------

export async function listForumPosts(category?: string, take = 20) {
  return prisma.forumPost.findMany({
    where: category ? { category } : undefined,
    include: { user: { select: { id: true, name: true, avatarUrl: true } }, _count: { select: { replies: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function getForumThread(postId: string) {
  return prisma.forumPost.findUnique({
    where: { id: postId },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
      replies: {
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function createForumPost(userId: string, title: string, body: string, category: string) {
  return prisma.forumPost.create({ data: { userId, title, body, category } });
}

export async function replyToForumPost(postId: string, userId: string, body: string) {
  return prisma.forumReply.create({ data: { postId, userId, body } });
}

// ---- Student Showcase -----------------------------------------------------

export async function listShowcase(take = 20) {
  return prisma.showcaseSubmission.findMany({
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function submitShowcase(
  userId: string,
  title: string,
  mediaUrl: string,
  description?: string
) {
  return prisma.showcaseSubmission.create({ data: { userId, title, mediaUrl, description } });
}

export async function likeShowcase(submissionId: string) {
  return prisma.showcaseSubmission.update({
    where: { id: submissionId },
    data: { likes: { increment: 1 } },
  });
}

// ---- Weekly Challenges ------------------------------------------------------

export async function listActiveChallenges() {
  const now = new Date();
  return prisma.challenge.findMany({
    where: { endDate: { gte: now } },
    include: { _count: { select: { entries: true } } },
    orderBy: { startDate: "asc" },
  });
}

export async function enterChallenge(challengeId: string, userId: string, mediaUrl: string) {
  const challenge = await prisma.challenge.findUniqueOrThrow({ where: { id: challengeId } });
  const now = new Date();
  if (now < challenge.startDate || now > challenge.endDate) {
    throw new Error("CHALLENGE_CLOSED");
  }
  return prisma.challengeEntry.create({ data: { challengeId, userId, mediaUrl } });
}

// ---- Q&A --------------------------------------------------------------------

export async function listQuestions(onlyUnanswered = false, take = 20) {
  return prisma.qnaQuestion.findMany({
    where: onlyUnanswered ? { answered: false } : undefined,
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function askQuestion(userId: string, question: string) {
  return prisma.qnaQuestion.create({ data: { userId, question } });
}

// ---- Events & Announcements --------------------------------------------------

export async function listUpcomingEvents() {
  return prisma.event.findMany({
    where: { date: { gte: new Date() } },
    orderBy: { date: "asc" },
  });
}

export async function listAnnouncements(take = 10) {
  return prisma.announcement.findMany({
    orderBy: { publishedAt: "desc" },
    take,
  });
}
