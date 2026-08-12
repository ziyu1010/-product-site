import { NewBannerForm } from "@/components/admin/NewBannerForm";
import { BannerList } from "@/components/admin/BannerList";
import { getAllBannersAdmin } from "@/lib/data/admin/banners";

export default async function AdminBannersPage() {
  const banners = await getAllBannersAdmin();

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-xl font-semibold text-foreground">Banner 管理</h1>
      <NewBannerForm />
      <div className="rounded-lg border border-border px-4">
        <BannerList banners={banners} />
      </div>
    </div>
  );
}
