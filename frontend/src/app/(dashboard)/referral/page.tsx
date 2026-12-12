import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { ReferralWorkspace } from "@/features/growth/components/ReferralWorkspace";

export const metadata: Metadata = {
  title: "Giới thiệu & Thưởng | CareerOS AI",
};

export default function ReferralPage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader
        titleVi="Chương trình Giới thiệu & Nhận thưởng"
        titleEn="Referral Rewards Program"
        subtitleVi="Mời đồng nghiệp tham gia CareerOS AI để nhận ngay +7 ngày Premium và +5 lượt AI thưởng cho mỗi lượt mời thành công."
        subtitleEn="Invite peers to earn +7 Premium days and +5 bonus AI credits per successful referral"
      />
      <ReferralWorkspace />
    </div>
  );
}
