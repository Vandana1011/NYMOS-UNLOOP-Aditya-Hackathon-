import { Link } from "react-router-dom";
import { ShieldCheck, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";

export function ProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("profile.title")}
        </h2>
        <p className="mt-1 text-sm text-[#665860]">{t("profile.subtitle")}</p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-4 border-b border-[#E5D9DD] pb-5">
          <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#681332] text-white">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold text-[#251C21]">
              {user?.fullName || "—"}
            </p>
            <Badge tone="brand" className="mt-1 uppercase">
              {user?.role || "user"}
            </Badge>
          </div>
        </div>

        <dl className="mt-5 space-y-3 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#665860]">{t("profile.nameLabel")}</dt>
            <dd className="mt-0.5 font-medium text-[#251C21]">{user?.fullName || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#665860]">{t("profile.emailLabel")}</dt>
            <dd className="mt-0.5 font-medium text-[#251C21]">{user?.email || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#665860]">{t("profile.roleLabel")}</dt>
            <dd className="mt-0.5 flex items-center gap-2 font-medium text-[#251C21]">
              <span className="capitalize">{user?.role || "user"}</span>
            </dd>
          </div>
        </dl>

        <p className="mt-5 flex items-start gap-2 rounded-xl bg-[#F8F4EE] px-3.5 py-2.5 text-xs text-[#665860]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
          <span>{t("profile.roleHint")}</span>
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/app/settings" className={buttonVariants({ variant: "outline", size: "sm" })}>
            {t("workspace.nav.settings")}
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default ProfilePage;
