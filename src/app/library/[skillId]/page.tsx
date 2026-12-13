import { notFound } from "next/navigation";
import { BookView } from "@/components/book/book-view";
import { allSkills, getSkill } from "@/data/curriculum";

interface SkillPageProps {
  params: Promise<{ skillId: string }>;
}

export function generateStaticParams() {
  return allSkills.map((skill) => ({ skillId: skill.id }));
}

export async function generateMetadata({ params }: SkillPageProps) {
  const { skillId } = await params;
  const skill = getSkill(skillId);
  return {
    title: skill ? `${skill.title} | فهم` : "المهارة | فهم",
    description: skill?.description,
  };
}

export default async function SkillPage({ params }: SkillPageProps) {
  const { skillId } = await params;
  const skill = getSkill(skillId);
  if (!skill) notFound();
  return <BookView skill={skill} />;
}
