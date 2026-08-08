export const dynamic = 'force-dynamic';

import { getTools } from '@/ai/flows/tool-management';
import { getSettings } from '@/ai/flows/settings-management';
import { getReviews } from '@/ai/flows/review-management';
import { notFound } from 'next/navigation';
import { ToolPage } from './_components/ToolPage';
import { ToolSidebar } from '@/components/tools/ToolSidebar';
import type { Metadata, ResolvingMetadata } from 'next';
import { cache } from 'react';

import { slugToComponentMap } from '@/lib/tool-map';

type Props = {
  params: Promise<{ slug: string }>;
}

export const generateMetadata = cache(async (
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const { slug } = await params;
  const tools = await getTools({ slug });
  const tool = tools[0];

  if (!tool) {
    const formattedName = slug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
    return {
      title: `${formattedName} - ToolifyAI`,
      description: `Use the free ${formattedName} tool online on ToolifyAI.`,
    };
  }

  return {
    title: tool.name,
    description: tool.description,
  };
});

// Statically generate routes at build time
export async function generateStaticParams() {
  const tools = await getTools();
  return tools.map((tool) => ({
    slug: tool.slug,
  }));
}

export default async function ToolPageWrapper({ params }: Props) {
  const { slug } = await params;

  // Fetch only the essential data for the main tool page
  const [settings, tools, toolReviews] = await Promise.all([
    getSettings(),
    getTools({ slug }),
    getReviews({ toolId: slug }),
  ]);

  let tool = tools[0];

  // If tool is not found or disabled in database, but exists in slugToComponentMap, create fallback tool object
  if ((!tool || tool.status === 'Disabled') && slugToComponentMap[slug]) {
    const formattedName = slug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
    tool = {
      id: slug,
      slug: slug,
      name: formattedName,
      description: `Free online ${formattedName} tool.`,
      category: 'text',
      icon: 'Wrench',
      plan: 'Free',
      status: 'Active',
      isNew: false,
      createdAt: new Date().toISOString(),
    };
  }

  // If the main tool is still not found, return 404
  if (!tool || tool.status === 'Disabled') {
    notFound();
  }

  const adSettings = settings?.advertisement ?? null;

  return (
    <ToolPage
      tool={tool}
      toolReviews={toolReviews}
      adSettings={adSettings}
      sidebarNode={<ToolSidebar adSettings={adSettings} currentToolSlug={slug} />}
      user={null}
    />
  );
}
