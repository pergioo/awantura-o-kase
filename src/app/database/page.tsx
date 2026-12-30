import { getQuestionsDatabase } from "@/actions/questionsDatabase";

import { DatabaseManager } from "./DatabaseManager";

export const dynamic = "force-dynamic";

const Page = async () => {
  const categories = await getQuestionsDatabase();

  return <DatabaseManager initialCategories={categories} />;
};

export default Page;
