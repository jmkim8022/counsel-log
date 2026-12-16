import type { Metadata } from "next";
import { SUBMISSION_MODE } from "@/lib/submission";
import { EntryButton } from "./entry-button";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "로그인 | 졸업생 상담일지" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-center text-2xl font-bold">졸업생 상담일지</h1>
        <p className="mt-2 text-center text-sm break-keep text-zinc-600 dark:text-zinc-400">
          청주공업고등학교 졸업생지원관
        </p>
        {SUBMISSION_MODE ? <EntryButton /> : <LoginForm />}
      </div>
    </main>
  );
}
