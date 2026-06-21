"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { authService } from "@/services/authService";
import toast from "react-hot-toast";

export default function OtpPage() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") || "";
  const mode = params.get("mode") || "forgot"; // forgot | verify

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      toast.error("Vui lòng nhập đủ 6 số OTP");
      return;
    }

    setLoading(true);
    try {
      await authService.verifyOtp(email, code);
      toast.success("Xác thực OTP thành công!");

      if (mode === "forgot") {
        router.push(`/reset-password?email=${email}&otp=${code}`);
      } else {
        router.push("/login");
      }
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authService.resendOtp(email);
      toast.success("Mã OTP mới đã được gửi tới email của bạn");
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch {
      // handled
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
          <ShieldCheck className="h-8 w-8 text-brand-400" />
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white">Kiểm tra email của bạn</h2>
        <p className="text-slate-400 mt-2 text-sm">
          Chúng tôi đã gửi mã 6 số tới{" "}
          <span className="text-brand-400 font-medium">{email}</span>
        </p>
      </div>

      {/* OTP Input */}
      <div className="flex gap-3 justify-center mb-8" onPaste={handlePaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { inputRefs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className={`w-12 h-14 text-center text-xl font-bold rounded-xl border transition-all outline-none
              bg-surface-800 text-white
              ${digit
                ? "border-brand-500 ring-1 ring-brand-500"
                : "border-slate-700 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              }`}
          />
        ))}
      </div>

      <button
        onClick={handleVerify}
        disabled={loading || otp.join("").length !== 6}
        className="w-full py-3 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-500/25 mb-4"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Đang xác thực...
          </>
        ) : (
          "Xác thực OTP"
        )}
      </button>

      <button
        onClick={handleResend}
        disabled={resending}
        className="w-full py-3 rounded-xl border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-slate-300 font-medium transition-all flex items-center justify-center gap-2"
      >
        {resending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RotateCcw className="h-4 w-4" />
        )}
        Gửi lại mã OTP
      </button>
    </div>
  );
}
