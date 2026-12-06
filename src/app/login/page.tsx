import Image from "next/image";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Image
            src="/brand/icon-192.png"
            alt="Dobinstal"
            width={64}
            height={64}
            className="rounded-2xl shadow-sm"
            priority
          />
          <div className="text-center">
            <h1 className="text-xl font-semibold">Dobinstal WorkSpace</h1>
            <p className="text-sm text-muted-foreground">Belső munkaterület</p>
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
