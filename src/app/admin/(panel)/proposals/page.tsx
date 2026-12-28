import { PapersPage } from "@/components/admin/PapersPage";
import { titled } from "@/server/title";
export const generateMetadata = titled("Proposals", "Teklifler");
export default function Page() { return <PapersPage kind="proposals" />; }
