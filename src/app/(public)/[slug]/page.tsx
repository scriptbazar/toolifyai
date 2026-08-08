import { getSettings } from '@/ai/flows/settings-management';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const settings = await getSettings();
    const pages = settings.page?.pages || [];
    return pages.map((page) => ({
      slug: page.slug,
    }));
  } catch (error) {
    console.warn("generateStaticParams fallback for dynamic pages:", error);
    return [];
  }
}

export default async function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let page = null;
  
  try {
    const settings = await getSettings();
    page = settings.page?.pages.find((p) => p.slug === slug) || null;
  } catch (e) {
    console.warn("CustomPage fallback rendering:", e);
  }

  if (!page) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold">{page.title}</CardTitle>
        </CardHeader>
        <CardContent>
            <div 
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: page.content || '' }}
            />
        </CardContent>
      </Card>
    </div>
  );
}
