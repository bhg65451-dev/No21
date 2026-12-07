CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TYPE "activity_type" AS ENUM ('card', 'roleplay', 'checkin');

CREATE TABLE "user_profiles" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "display_name" TEXT NOT NULL,
  "primary_dialect" TEXT NOT NULL DEFAULT 'sixian',
  "compare_dialect" TEXT NOT NULL DEFAULT 'hailu',
  "weekly_goal_minutes" INTEGER NOT NULL DEFAULT 150,
  CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "workplace_cards" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "topic" TEXT NOT NULL,
  "mandarin_term" TEXT NOT NULL,
  "natural_mixed_say" TEXT NOT NULL,
  "sixian_text" TEXT NOT NULL,
  "sixian_pinyin" TEXT NOT NULL,
  "sixian_audio_url" TEXT,
  "hailu_text" TEXT NOT NULL,
  "hailu_pinyin" TEXT NOT NULL,
  "hailu_audio_url" TEXT,
  "dialect_diff_note" TEXT NOT NULL,
  "elder_check_prompt" TEXT NOT NULL,
  CONSTRAINT "workplace_cards_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "workplace_cards_topic_mandarin_term_key" ON "workplace_cards"("topic", "mandarin_term");

CREATE TABLE "roleplay_turns" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "session_id" TEXT NOT NULL,
  "scenario" TEXT NOT NULL,
  "user_input" TEXT NOT NULL,
  "suggested_sixian" TEXT NOT NULL,
  "suggested_pinyin" TEXT NOT NULL,
  "explanation" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "roleplay_turns_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "roleplay_turns_session_id_created_at_idx" ON "roleplay_turns"("session_id", "created_at");

CREATE TABLE "voice_checkins" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "prompt_title" TEXT NOT NULL,
  "audio_path" TEXT NOT NULL,
  "duration_sec" INTEGER NOT NULL,
  "likes_count" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "voice_checkins_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "voice_checkins_duration_sec_check" CHECK ("duration_sec" BETWEEN 1 AND 20)
);
CREATE INDEX "voice_checkins_created_at_idx" ON "voice_checkins"("created_at");

CREATE TABLE "study_logs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "activity_type" "activity_type" NOT NULL,
  "minutes" INTEGER NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "study_logs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "study_logs_user_id_created_at_idx" ON "study_logs"("user_id", "created_at");

ALTER TABLE "voice_checkins" ADD CONSTRAINT "voice_checkins_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "study_logs" ADD CONSTRAINT "study_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;


