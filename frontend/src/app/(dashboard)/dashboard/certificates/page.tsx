"use client";

import { useEffect, useState } from "react";
import { certificateService } from "@/services/certificateService";
import { Certificate } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, ExternalLink, Loader2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function CertificatesPage() {
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    certificateService.getMyCertificates()
      .then((res) => setCerts(res.data.data))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Chứng chỉ của tôi</h1>
        <p className="text-slate-400 mt-1">Danh sách các chứng chỉ bạn đã đạt được</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 text-brand-400 animate-spin" />
        </div>
      ) : certs.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <Award className="h-14 w-14 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-300 text-lg font-medium mb-2">Chưa có chứng chỉ nào</p>
            <p className="text-slate-500 text-sm">Hoàn thành khóa học để nhận chứng chỉ đầu tiên nhé!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {certs.map((cert) => (
            <Card key={cert.id} className="hover:border-yellow-500/30 transition-all group">
              <CardContent className="p-6">
                <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mb-4">
                  <Award className="h-7 w-7 text-yellow-400" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1 line-clamp-2">
                  {cert.course?.title || "Khóa học không xác định"}
                </h3>
                <p className="text-sm text-slate-500 mb-1">bởi {cert.course?.teacherName || "Chưa cập nhật"}</p>
                <p className="text-xs text-slate-600 mb-4">Cấp ngày {formatDate(cert.issuedAt)}</p>
                <div className="flex gap-2">
                  <a
                    href={cert.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button variant="outline" size="sm" className="w-full gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5" /> Xem
                    </Button>
                  </a>
                  <a href={cert.certificateUrl} download>
                    <Button size="sm" className="gap-1.5">
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
