import { getQuestionsDatabase } from "@/actions/questionsDatabase";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { isAdminAuthenticated } from "@/lib/adminAuth";

import { DatabaseManager } from "./DatabaseManager";

export const dynamic = "force-dynamic";

const Page = async () => {
  if (!(await isAdminAuthenticated())) {
    return <AdminAuthGate title="Baza pytań" />;
  }

  const categories = await getQuestionsDatabase();

  return <DatabaseManager initialCategories={categories} />;
};

export default Page;
