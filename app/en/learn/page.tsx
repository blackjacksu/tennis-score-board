import { LearnIndex } from "@/components/Learn";
import { learnMetadata } from "@/lib/learnMeta";

export const metadata = learnMetadata("en");

export default function Page() {
  return <LearnIndex />;
}
