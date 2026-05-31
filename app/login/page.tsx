import PasswordForm from "@/components/PasswordForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-xl font-semibold tracking-tight">Rhino Tutor</h1>
          <p className="text-sm text-stone-500 mt-1">Enter your class password to continue.</p>
        </div>
        <PasswordForm />
      </div>
    </main>
  );
}
