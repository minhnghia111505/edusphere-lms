"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, AlertTriangle, Loader2, ArrowRight, Home } from "lucide-react";

type PaymentStatus = "success" | "failed" | "invalid" | "loading";

const VNPAY_ERROR_CODES: Record<string, string> = {
  "07": "Giao dịch bị nghi ngờ gian lận. Vui lòng liên hệ ngân hàng.",
  "09": "Thẻ/Tài khoản chưa đăng ký dịch vụ Internet Banking.",
  "10": "Xác thực thông tin thẻ thất bại quá 3 lần.",
  "11": "Giao dịch đã hết hạn thanh toán. Vui lòng thử lại.",
  "12": "Thẻ/Tài khoản đã bị khóa.",
  "13": "Sai mã OTP. Vui lòng thực hiện lại giao dịch.",
  "24": "Bạn đã hủy giao dịch.",
  "51": "Tài khoản không đủ số dư.",
  "65": "Vượt quá hạn mức giao dịch trong ngày.",
  "75": "Ngân hàng đang bảo trì.",
  "79": "Sai mật khẩu thanh toán quá số lần quy định.",
  "99": "Lỗi không xác định. Vui lòng thử lại.",
};

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<PaymentStatus>("loading");
  const [courseId, setCourseId] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [count, setCount] = useState(5);

  useEffect(() => {
    const s = searchParams.get("status") as PaymentStatus;
    const cId = searchParams.get("courseId");
    const code = searchParams.get("code");
    setStatus(s || "invalid");
    setCourseId(cId);
    setErrorCode(code);
  }, [searchParams]);

  // Auto redirect về khóa học sau 5s nếu thành công
  useEffect(() => {
    if (status !== "success" || !courseId) return;
    
    if (count <= 0) {
      router.push(`/dashboard/courses/${courseId}`);
      return;
    }

    const interval = setInterval(() => {
      setCount(c => c - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [status, courseId, count, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-surface-950">
      <div className="w-full max-w-md text-center">
        {status === "success" ? (
          <SuccessView courseId={courseId} count={count} />
        ) : status === "failed" ? (
          <FailedView courseId={courseId} errorCode={errorCode} />
        ) : (
          <InvalidView />
        )}
      </div>
    </div>
  );
}

// ─── Success ─────────────────────────────────────────────────────────────────
function SuccessView({ courseId, count }: { courseId: string | null; count: number }) {
  return (
    <div className="animate-fade-in">
      {/* Icon */}
      <div className="relative mx-auto w-28 h-28 mb-6">
        <div className="absolute inset-0 rounded-full bg-green-500/20 animate-ping" />
        <div className="relative w-28 h-28 rounded-full bg-green-500/10 border-2 border-green-500/40 flex items-center justify-center">
          <CheckCircle2 className="h-14 w-14 text-green-400" />
        </div>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-3">🎉 Thanh toán thành công!</h1>
        <p className="text-slate-400 leading-relaxed">
          Giao dịch của bạn đã được xác nhận. Bạn đã được ghi danh vào khóa học và 
          có thể bắt đầu học ngay bây giờ.
        </p>
      </div>

      {/* Auto redirect */}
      <div className="mb-6 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
        Tự động chuyển về khóa học sau <span className="font-bold text-lg">{count}</span>s...
      </div>

      <div className="flex gap-3 justify-center flex-wrap">
        {courseId && (
          <Link href={`/dashboard/courses/${courseId}`}>
            <Button size="lg" className="gap-2 shadow-lg shadow-brand-500/25">
              Vào học ngay <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}
        <Link href="/dashboard">
          <Button variant="outline" size="lg" className="gap-2">
            <Home className="h-4 w-4" /> Trang chủ
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ─── Failed ──────────────────────────────────────────────────────────────────
function FailedView({ courseId, errorCode }: { courseId: string | null; errorCode: string | null }) {
  const reason = errorCode ? (VNPAY_ERROR_CODES[errorCode] ?? VNPAY_ERROR_CODES["99"]) : "Giao dịch không thành công.";

  return (
    <div className="animate-fade-in">
      <div className="mx-auto w-28 h-28 mb-6 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
        <XCircle className="h-14 w-14 text-red-400" />
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-3">Thanh toán thất bại</h1>
        <p className="text-slate-400 leading-relaxed mb-4">{reason}</p>
        {errorCode && (
          <p className="text-xs text-slate-600">Mã lỗi VNPay: {errorCode}</p>
        )}
      </div>

      <div className="flex gap-3 justify-center flex-wrap">
        {courseId && (
          <Link href={`/dashboard/courses/${courseId}`}>
            <Button size="lg" className="gap-2 shadow-lg shadow-brand-500/25">
              💳 Thử thanh toán lại
            </Button>
          </Link>
        )}
        <Link href="/dashboard">
          <Button variant="outline" size="lg" className="gap-2">
            <Home className="h-4 w-4" /> Trang chủ
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ─── Invalid Signature ────────────────────────────────────────────────────────
function InvalidView() {
  return (
    <div className="animate-fade-in">
      <div className="mx-auto w-28 h-28 mb-6 rounded-full bg-yellow-500/10 border-2 border-yellow-500/30 flex items-center justify-center">
        <AlertTriangle className="h-14 w-14 text-yellow-400" />
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-3">Giao dịch không hợp lệ</h1>
        <p className="text-slate-400 leading-relaxed">
          Chữ ký giao dịch không khớp. Yêu cầu có thể đã bị giả mạo hoặc đã hết hạn.
        </p>
      </div>

      <Link href="/dashboard">
        <Button size="lg" className="gap-2">
          <Home className="h-4 w-4" /> Quay về trang chủ
        </Button>
      </Link>
    </div>
  );
}

// ─── Page Wrapper (Suspense required for useSearchParams) ─────────────────────
export default function PaymentResultPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    }>
      <PaymentResultContent />
    </Suspense>
  );
}
