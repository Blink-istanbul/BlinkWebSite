import { AuthScreen } from "@/components/tools/AuthScreen";
import { doorTitle } from "@/server/title";

export const generateMetadata = doorTitle("Sign in", "Giriş");
export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { return <AuthScreen area="client" kind="login" searchParams={searchParams} />; }
