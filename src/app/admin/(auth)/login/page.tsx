import { AuthScreen } from "@/components/tools/AuthScreen";
import { adminDoorTitle } from "@/server/title";
export const generateMetadata = adminDoorTitle("Sign in", "Giriş");
export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { return <AuthScreen area="admin" kind="login" searchParams={searchParams} />; }
