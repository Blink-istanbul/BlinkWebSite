import { LegalPage, legalMeta } from "@/components/site/LegalPage";
import { loc, type LP } from "@/lib/seo";
export const generateMetadata = async ({ params }: LP) => legalMeta("privacy", loc((await params).locale));
export default async function Page({ params }: LP) { return <LegalPage doc="privacy" locale={loc((await params).locale)} />; }
