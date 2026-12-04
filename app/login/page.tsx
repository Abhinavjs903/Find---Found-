import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-5 py-12">
      <Suspense fallback={<div className="text-sm text-[#667085]">Loading...</div>}>
        <AuthForm />
      </Suspense>
    </main>
  );
}
