import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left: Branding panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-brand-900 via-brand-800 to-purple-900 items-center justify-center p-12 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-[-80px] left-[-80px] w-[400px] h-[400px] rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute bottom-[-60px] right-[-60px] w-[350px] h-[350px] rounded-full bg-purple-600/20 blur-3xl" />

        <div className="relative z-10 text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <span className="text-white text-2xl font-black">E</span>
            </div>
            <span className="text-3xl font-bold text-white tracking-tight">
              Edu<span className="text-brand-300">Sphere</span>
            </span>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Learn Without
            <br />
            <span className="text-gradient bg-gradient-to-r from-brand-300 to-purple-300 bg-clip-text text-transparent">
              Limits
            </span>
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed max-w-sm mx-auto">
            Access thousands of courses, track your progress, and get AI-powered assistance on your learning journey.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-12">
            {[
              { value: "10K+", label: "Courses" },
              { value: "50K+", label: "Students" },
              { value: "500+", label: "Teachers" },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-2xl p-4">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-slate-400 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Form area */}
      <div className="flex-1 flex items-center justify-center p-6 bg-surface-900 lg:bg-surface-900/95">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center">
              <span className="text-white text-lg font-black">E</span>
            </div>
            <span className="text-xl font-bold text-white">
              Edu<span className="text-brand-400">Sphere</span>
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
