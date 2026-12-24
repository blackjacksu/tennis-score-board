import { LearnIndex } from "@/components/Learn";
import { learnMetadata } from "@/lib/learnMeta";

export const metadata = learnMetadata("zh");

export default function Page() {
  return <LearnIndex />;
}
