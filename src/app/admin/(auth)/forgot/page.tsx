import { AuthScreen } from "@/components/tools/AuthScreen";
import { adminDoorTitle } from "@/server/title";
export const generateMetadata = adminDoorTitle("Password", "Şifre");
export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { return <AuthScreen area="admin" kind="forgot" searchParams={searchParams} />; }
