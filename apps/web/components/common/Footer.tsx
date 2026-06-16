import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-bg-secondary py-12">
      <div className="mx-auto max-w-7xl px-4 text-center text-sm text-slate-400 sm:px-6">
        <p className="mb-2 font-medium text-slate-300">HireReady PK — Train Like You&apos;re Already Hired</p>
        <p>Made in Pakistan 🇵🇰 for Pakistan&apos;s tech community</p>
        <div className="mt-4 flex justify-center gap-4">
          <Link href="/login" className="hover:text-white">Login</Link>
          <Link href="/register" className="hover:text-white">Register</Link>
        </div>
      </div>
    </footer>
  );
}
