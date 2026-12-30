import { AdminAuthGate } from "@/components/AdminAuthGate";
import { isAdminAuthenticated } from "@/lib/adminAuth";

import { AdminPanel } from "./AdminPanel";

export const dynamic = "force-dynamic";

const Page = async () => {
  if (!(await isAdminAuthenticated())) {
    return <AdminAuthGate title="Panel prowadzącego" />;
  }

  return <AdminPanel />;
};

export default Page;
