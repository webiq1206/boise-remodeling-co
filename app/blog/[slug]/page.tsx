import ProjectNextStep from "@/components/ProjectNextStep";
import { InteriorPage } from '@/components/approved/InteriorLayout';
import { BlogPostLayout } from "@/components/marketing/BlogPostLayout";
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import { buildCanonical,FEED_ALTERNATES,fitDescription,stripBrandSuffix } from "@/lib/page-metadata";
import {
generateArticleSchema,
generateBreadcrumbSchema,
generateFAQSchema,
generateSpeakableSchema,
} from "@/lib/schema";
import { generateSafePageTitle,getBaseUrl } from "@/lib/seo";
import { toSentenceCase } from '@/shared/sentenceCase';
import { CONTENT_AUTHOR } from "@/shared/authors";
import { BLOG_POSTS } from "@/shared/blogContent";
import {
getAbsoluteImageUrl,
getBlogHeroImage,
getBlogImageAlt,
} from "@/shared/blogImages";
import { getBlogOgImage } from "@/shared/blogOgImages";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const post = BLOG_POSTS.find((p) => p.slug === params.slug);

  if (!post) {
    return withBrandPageMetadata(await ({ title: "Post Not Found" }), "/blog/[slug]");
  }

  // Keep the complete authored topic and append the layout brand only once.
  // Search engines control display truncation; stored metadata stays readable.
  const rawTitle = post.seoTitle || post.title;
  const title = generateSafePageTitle(stripBrandSuffix(rawTitle));
  const description =
    fitDescription(post.metaDescription || post.excerpt);
  const heroPath = getBlogHeroImage(post.slug, post.heroImage);
  const imageUrl = getAbsoluteImageUrl(heroPath, getBaseUrl());
  const imageAlt = getBlogImageAlt(post.slug);

  // Prefer the branded Open Graph share card (photo + dark overlay + title +
  // seal, 1200x630) when one exists; fall back to the featured hero image.
  const ogCard = getBlogOgImage(post.slug);
  const shareImageUrl = ogCard ? getAbsoluteImageUrl(ogCard, getBaseUrl()) : imageUrl;

  return withBrandPageMetadata(await ({
    title,
    description,
    alternates: {
      canonical: buildCanonical(`/blog/${post.slug}`),
      types: FEED_ALTERNATES,
    },
    openGraph: {
      title,
      description,
      url: buildCanonical(`/blog/${post.slug}`),
      type: "article",
      publishedTime: post.publishedAt,
      images: [{ url: shareImageUrl, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImageUrl],
    },
  }), "/blog/[slug]");
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const post = BLOG_POSTS.find((p) => p.slug === params.slug);

  if (!post) {
    notFound();
  }

  const articleSchema = generateArticleSchema({
    // The headline is the visible H1 (sentence case), SEO audit REM-T7.
    title: toSentenceCase(post.title),
    description: post.excerpt,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    author: CONTENT_AUTHOR.name,
    authorUrl: CONTENT_AUTHOR.url,
    slug: post.slug,
    image: getAbsoluteImageUrl(getBlogHeroImage(post.slug, post.heroImage), getBaseUrl()),
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: post.title, url: `/blog/${post.slug}` },
  ]);

  const faqSchema = post.faqs.length > 0 ? generateFAQSchema(post.faqs) : null;
  const speakableSchema = post.quickAnswer
    ? generateSpeakableSchema({ name: post.title, path: `/blog/${post.slug}` })
    : null;

  return (
    <InteriorPage kind="blog"><>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {speakableSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(speakableSchema) }}
        />
      )}
      <BlogPostLayout post={post} formatDate={formatDate} />
      <ProjectNextStep topic={post.slug} />
    </></InteriorPage>
  );
}
