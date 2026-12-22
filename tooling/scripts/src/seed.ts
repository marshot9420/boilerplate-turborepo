import { randomBytes } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadSeedEnv } from "./seed-env.ts";

const currentDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(currentDir, "../../..");

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
}

function withoutSeedKey<TData extends { key: string }>(data: TData): Omit<TData, "key"> {
  const { key: _key, ...rest } = data;

  return rest;
}

function withoutSeedKeyAndId<TData extends { id: string; key: string }>(
  data: TData,
): Omit<TData, "id" | "key"> {
  const { id: _id, key: _key, ...rest } = data;

  return rest;
}

loadSeedEnv("development", rootDir);

const { disconnectScriptPrisma, scriptPrisma } = await import("@repo/database/script-client");

const prisma = scriptPrisma;

const now = new Date();

const SEED_UUID_PREFIX = "00000000-0000-4000-8000";

function createSeedUuid(sequence: number) {
  return `${SEED_UUID_PREFIX}-${String(sequence).padStart(12, "0")}`;
}

const SEED_USERS = [
  {
    key: "admin",
    id: createSeedUuid(1),
    email: "admin@example.com",
    name: "관리자",
    avatarUrl: "https://example.com/avatars/admin.png",
    nickname: "admin",
    role: "ADMIN",
    status: "ACTIVE",
    lastLoginAt: now,
    deletedAt: null,
  },
  {
    key: "manager",
    id: createSeedUuid(2),
    email: "manager@example.com",
    name: "운영 관리자",
    avatarUrl: "https://example.com/avatars/manager.png",
    nickname: "manager",
    role: "ADMIN",
    status: "ACTIVE",
    lastLoginAt: addDays(now, -1),
    deletedAt: null,
  },
  {
    key: "normal01",
    id: createSeedUuid(3),
    email: "user01@example.com",
    name: "일반 사용자 01",
    avatarUrl: "https://example.com/avatars/user01.png",
    nickname: "normal_user_01",
    role: "USER",
    status: "ACTIVE",
    lastLoginAt: addDays(now, -1),
    deletedAt: null,
  },
  {
    key: "normal02",
    id: createSeedUuid(4),
    email: "user02@example.com",
    name: "일반 사용자 02",
    avatarUrl: "https://example.com/avatars/user02.png",
    nickname: "normal_user_02",
    role: "USER",
    status: "ACTIVE",
    lastLoginAt: addDays(now, -2),
    deletedAt: null,
  },
  {
    key: "normal03",
    id: createSeedUuid(5),
    email: "user03@example.com",
    name: "일반 사용자 03",
    avatarUrl: "https://example.com/avatars/user03.png",
    nickname: "normal_user_03",
    role: "USER",
    status: "ACTIVE",
    lastLoginAt: addDays(now, -3),
    deletedAt: null,
  },
  {
    key: "normal04",
    id: createSeedUuid(6),
    email: "user04@example.com",
    name: "일반 사용자 04",
    avatarUrl: null,
    nickname: "normal_user_04",
    role: "USER",
    status: "ACTIVE",
    lastLoginAt: addDays(now, -4),
    deletedAt: null,
  },
  {
    key: "normal05",
    id: createSeedUuid(7),
    email: "user05@example.com",
    name: "일반 사용자 05",
    avatarUrl: null,
    nickname: "normal_user_05",
    role: "USER",
    status: "ACTIVE",
    lastLoginAt: addDays(now, -5),
    deletedAt: null,
  },
  {
    key: "suspended",
    id: createSeedUuid(8),
    email: "suspended@example.com",
    name: "정지 사용자",
    avatarUrl: null,
    nickname: "suspended_user",
    role: "USER",
    status: "SUSPENDED",
    lastLoginAt: addDays(now, -7),
    deletedAt: null,
  },
  {
    key: "banned",
    id: createSeedUuid(9),
    email: "banned@example.com",
    name: "차단 사용자",
    avatarUrl: null,
    nickname: "banned_user",
    role: "USER",
    status: "BANNED",
    lastLoginAt: addDays(now, -14),
    deletedAt: null,
  },
  {
    key: "deleted",
    id: createSeedUuid(10),
    email: "deleted@example.com",
    name: "삭제 사용자",
    avatarUrl: null,
    nickname: "deleted_user",
    role: "USER",
    status: "DELETED",
    lastLoginAt: addDays(now, -30),
    deletedAt: addDays(now, -1),
  },
] as const;

type SeedUserKey = (typeof SEED_USERS)[number]["key"];

const SEED_OAUTH_ACCOUNTS = [
  {
    id: createSeedUuid(101),
    provider: "GOOGLE",
    providerUserId: "seed-google-admin",
    userKey: "admin",
  },
  {
    id: createSeedUuid(102),
    provider: "GOOGLE",
    providerUserId: "seed-google-manager",
    userKey: "manager",
  },
  {
    id: createSeedUuid(103),
    provider: "NAVER",
    providerUserId: "seed-naver-user-01",
    userKey: "normal01",
  },
  {
    id: createSeedUuid(104),
    provider: "KAKAO",
    providerUserId: "seed-kakao-user-02",
    userKey: "normal02",
  },
  {
    id: createSeedUuid(105),
    provider: "GOOGLE",
    providerUserId: "seed-google-user-03",
    userKey: "normal03",
  },
  {
    id: createSeedUuid(106),
    provider: "NAVER",
    providerUserId: "seed-naver-user-04",
    userKey: "normal04",
  },
  {
    id: createSeedUuid(107),
    provider: "KAKAO",
    providerUserId: "seed-kakao-user-05",
    userKey: "normal05",
  },
  {
    id: createSeedUuid(108),
    provider: "GOOGLE",
    providerUserId: "seed-google-suspended",
    userKey: "suspended",
  },
  {
    id: createSeedUuid(109),
    provider: "NAVER",
    providerUserId: "seed-naver-banned",
    userKey: "banned",
  },
  {
    id: createSeedUuid(110),
    provider: "KAKAO",
    providerUserId: "seed-kakao-deleted",
    userKey: "deleted",
  },
] as const satisfies ReadonlyArray<{
  id: string;
  provider: "GOOGLE" | "NAVER" | "KAKAO";
  providerUserId: string;
  userKey: SeedUserKey;
}>;

const SEED_CONTENTS = [
  {
    id: createSeedUuid(201),
    title: "30분으로 줄인 주간 회고",
    content:
      "지난주에는 잘한 일, 막힌 일, 다음 시도 한 가지씩만 적었습니다. 이야기할 주제가 선명해지자 회고가 끝난 직후 다음 작업을 시작할 수 있었어요.",
    status: "PUBLISHED",
    authorKey: "normal01",
  },
  {
    id: createSeedUuid(202),
    title: "종이로 먼저 그려 본 예약 화면",
    content:
      "달력에서 날짜를 먼저 누를까요, 시간부터 고를까요? 종이 카드를 바꿔 가며 예약을 받아 보니 주말만 찾는 사람과 빈 시간부터 찾는 사람이 달랐습니다.",
    status: "PUBLISHED",
    authorKey: "normal02",
  },
  {
    id: createSeedUuid(203),
    title: "첫 사용자가 멈춘 곳은 가입 버튼이었어요",
    content:
      "회원 가입 뒤에 무엇이 나오는지 알 수 없다는 이야기를 들었습니다. 가입 전에 예시 노트를 하나 읽을 수 있게 열어 둔 뒤 다시 사용을 부탁했어요.",
    status: "PUBLISHED",
    authorKey: "normal03",
  },
  {
    id: createSeedUuid(204),
    title: "빈 화면에 첫 문장을 넣어 봤습니다",
    content:
      "아무것도 없는 편집기를 켜면 한참을 망설이게 됩니다. 오늘 해결한 문제를 한 줄로 적어 달라는 질문을 제목 아래에 넣었습니다.",
    status: "PUBLISHED",
    authorKey: "normal04",
  },
  {
    id: createSeedUuid(205),
    title: "동네 책방 지도를 만든 주말",
    content:
      "처음에는 지도에 책방 위치만 표시했습니다. 직접 세 곳을 돌고 나니 화요일에 문을 여는지, 조용히 앉아 읽을 수 있는지가 더 궁금해졌어요. 다음에는 이 두 가지를 표시해 보려고 합니다.",
    status: "PUBLISHED",
    authorKey: "normal05",
  },
  {
    id: createSeedUuid(206),
    title: "작업 노트에 처음 글을 쓴다면",
    content:
      "오늘 만든 것과 그 과정에서 바뀐 생각을 한 가지씩 적어 보세요. 완성 전이라도 좋습니다. 글은 누구나 읽을 수 있으니 개인 정보와 비공개 자료는 빼 주세요.",
    status: "PUBLISHED",
    authorKey: "admin",
  },
  {
    id: createSeedUuid(207),
    title: "인터뷰 기록 정리하기",
    content: "공개하기 전에 참여자의 동의를 확인하고 인용문을 정리하고 있습니다.",
    status: "HIDDEN",
    authorKey: "normal01",
  },
  {
    id: createSeedUuid(208),
    title: "새 로고 후보 두 가지",
    content: "디자인 검토가 끝난 뒤 작업 과정을 공유할 예정입니다.",
    status: "HIDDEN",
    authorKey: "manager",
  },
  {
    id: createSeedUuid(209),
    title: "지난달 모임 신청 안내",
    content: "신청이 마감된 모임입니다.",
    status: "DELETED",
    authorKey: "normal02",
  },
  {
    id: createSeedUuid(210),
    title: "초기 화면 점검 메모",
    content: "첫 버전의 화면 점검을 마쳤습니다.",
    status: "DELETED",
    authorKey: "manager",
  },
] as const satisfies ReadonlyArray<{
  id: string;
  title: string;
  content: string;
  status: "PUBLISHED" | "HIDDEN" | "DELETED";
  authorKey: SeedUserKey;
}>;

const SEED_SESSIONS = [
  {
    id: createSeedUuid(301),
    expiresAt: addDays(now, 30),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed Admin Active Session",
    userKey: "admin",
  },
  {
    id: createSeedUuid(302),
    expiresAt: addDays(now, 30),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed Manager Active Session",
    userKey: "manager",
  },
  {
    id: createSeedUuid(303),
    expiresAt: addDays(now, 30),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed User 01 Active Session",
    userKey: "normal01",
  },
  {
    id: createSeedUuid(304),
    expiresAt: addDays(now, 14),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed User 02 Active Session",
    userKey: "normal02",
  },
  {
    id: createSeedUuid(305),
    expiresAt: addDays(now, 7),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed User 03 Active Session",
    userKey: "normal03",
  },
  {
    id: createSeedUuid(306),
    expiresAt: addDays(now, -1),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed User 04 Expired Session",
    userKey: "normal04",
  },
  {
    id: createSeedUuid(307),
    expiresAt: addDays(now, -3),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed User 05 Expired Session",
    userKey: "normal05",
  },
  {
    id: createSeedUuid(308),
    expiresAt: addDays(now, 30),
    revokedAt: addDays(now, -1),
    ipAddress: "127.0.0.1",
    userAgent: "Seed User 01 Revoked Session",
    userKey: "normal01",
  },
  {
    id: createSeedUuid(309),
    expiresAt: addDays(now, 30),
    revokedAt: null,
    ipAddress: "127.0.0.1",
    userAgent: "Seed Suspended Active Session",
    userKey: "suspended",
  },
  {
    id: createSeedUuid(310),
    expiresAt: addDays(now, 30),
    revokedAt: addDays(now, -7),
    ipAddress: "127.0.0.1",
    userAgent: "Seed Banned Revoked Session",
    userKey: "banned",
  },
] as const satisfies ReadonlyArray<{
  id: string;
  expiresAt: Date;
  revokedAt: Date | null;
  ipAddress: string;
  userAgent: string;
  userKey: SeedUserKey;
}>;

function getSeedUser(
  usersByKey: Map<SeedUserKey, { email: string; id: string }>,
  key: SeedUserKey,
) {
  const user = usersByKey.get(key);

  if (!user) {
    throw new Error(`Seed user not found: ${key}`);
  }

  return user;
}

async function main() {
  console.info("Seed started.");

  await prisma.$transaction(async (transaction) => {
    const usersByKey = new Map<SeedUserKey, { email: string; id: string }>();

    for (const user of SEED_USERS) {
      const createdUser = await transaction.user.upsert({
        where: {
          id: user.id,
        },
        create: withoutSeedKey(user),
        update: withoutSeedKeyAndId(user),
      });

      usersByKey.set(user.key, {
        id: createdUser.id,
        email: createdUser.email,
      });
    }

    for (const oauthAccount of SEED_OAUTH_ACCOUNTS) {
      const user = getSeedUser(usersByKey, oauthAccount.userKey);

      await transaction.userOAuthAccount.upsert({
        where: {
          id: oauthAccount.id,
        },
        create: {
          id: oauthAccount.id,
          email: user.email,
          provider: oauthAccount.provider,
          providerUserId: oauthAccount.providerUserId,
          user: {
            connect: {
              id: user.id,
            },
          },
        },
        update: {
          email: user.email,
          provider: oauthAccount.provider,
          providerUserId: oauthAccount.providerUserId,
          user: {
            connect: {
              id: user.id,
            },
          },
        },
      });
    }

    for (const [index, content] of SEED_CONTENTS.entries()) {
      const writtenAt = addDays(now, index - SEED_CONTENTS.length + 1);
      const author = getSeedUser(usersByKey, content.authorKey);

      await transaction.content.upsert({
        where: {
          id: content.id,
        },
        create: {
          id: content.id,
          createdAt: writtenAt,
          updatedAt: writtenAt,
          title: content.title,
          content: content.content,
          status: content.status,
          author: {
            connect: {
              id: author.id,
            },
          },
        },
        update: {
          createdAt: writtenAt,
          updatedAt: writtenAt,
          title: content.title,
          content: content.content,
          status: content.status,
          author: {
            connect: {
              id: author.id,
            },
          },
        },
      });
    }

    for (const session of SEED_SESSIONS) {
      const user = getSeedUser(usersByKey, session.userKey);
      // Seed session states without issuing a usable login token. Rotate old fixtures on re-seed.
      const tokenHash = randomBytes(32).toString("hex");

      await transaction.userSession.upsert({
        where: {
          id: session.id,
        },
        create: {
          id: session.id,
          tokenHash,
          expiresAt: session.expiresAt,
          revokedAt: session.revokedAt,
          ipAddress: session.ipAddress,
          userAgent: session.userAgent,
          user: {
            connect: {
              id: user.id,
            },
          },
        },
        update: {
          tokenHash,
          expiresAt: session.expiresAt,
          revokedAt: session.revokedAt,
          ipAddress: session.ipAddress,
          userAgent: session.userAgent,
          user: {
            connect: {
              id: user.id,
            },
          },
        },
      });
    }
  });

  console.info("Seed completed.");
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectScriptPrisma();
  });
