import { PapersPage } from "@/components/admin/PapersPage";
import { titled } from "@/server/title";
export const generateMetadata = titled("Invoices", "Faturalar");
export default function Page() { return <PapersPage kind="invoices" />; }
