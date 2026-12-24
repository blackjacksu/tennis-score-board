import { LearnTopic } from "@/components/Learn";
import { LEARN_TOPICS } from "@/lib/guidePages";
import { learnMetadata } from "@/lib/learnMeta";

type Props = { params: Promise<{ id: string }> };

// Only our own topics exist; anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => LEARN_TOPICS.map(({ id }) => ({ id }));
export const generateMetadata = async ({ params }: Props) => learnMetadata("en", (await params).id);

export default async function Page({ params }: Props) {
  return <LearnTopic id={(await params).id} />;
}
