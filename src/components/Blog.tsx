import { EntryMetadata, EntrySummary, EntryThumbnail, EntryTitle, MetadataLinks } from './CollectionEntry';
import { Collection, compareDate, facet, titleSort, useCollection, type CollectionControl } from './Collection';
import type { Post } from '../types';
import { ShareLink } from './CopyAction';
import type { HtmlContent as Renderer } from './HtmlContent';
import { CollectionBackLink, EntryNavigation } from './EntryNavigation';
import { MediaPreview } from './MediaPreview';

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dateLabel = (date: string) => dateFormat.format(new Date(date));

function PostByline({ post }: { post: Post }) {
  return <EntryMetadata className="post-byline">
    <time className="post-date" dateTime={post.date}>{dateLabel(post.date)}</time>
    <span>{post.readingMinutes} min read</span>
  </EntryMetadata>;
}

function PostTopics({ post }: { post: Post }) {
  if (!post.topic && !post.tags?.length) return null;
  return <EntryMetadata className="entry-topics">
    <MetadataLinks section="blog" items={[
      ...(post.topic ? [{ field: 'topic' as const, value: post.topic }] : []),
      ...(post.tags ?? []).map(value => ({ field: 'tag' as const, value })),
    ]}/>
  </EntryMetadata>;
}

export function BlogDirectory({ posts }: { posts: Post[] }) {
  const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
  const topics = [...new Set(posts.flatMap(post => post.topic ? [post.topic] : []))].sort();
  const tags = [...new Set(posts.flatMap(post => post.tags ?? []))].sort();
  const controls: CollectionControl[] = [
    facet('topic', 'Topic', topics, 'All topics'),
    facet('tag', 'Tag', tags, 'All tags'),
    facet('year', 'Year', years, 'All years'),
    { key: 'sort', label: 'Sort', options: [{value: 'newest', label: 'Newest'}, {value: 'oldest', label: 'Oldest'}, ...titleSort] },
  ];
  const model = useCollection(posts, controls,
    (post, state) => (!state.get('year') || post.date.slice(0, 4) === state.get('year')) &&
      (!state.get('topic') || post.topic === state.get('topic')) &&
      (!state.get('tag') || Boolean(post.tags?.includes(state.get('tag')!))),
    post => [post.summary, dateLabel(post.date), post.topic ?? '', ...(post.tags ?? []), post.content.replace(/<[^>]*>/g, ' ')],
    (a, b, order) => compareDate(a.date, b.date, order));
  const { results } = model;
  return <section className="blog-collection journal-page">
    <Collection title="Blog" introduction="Build notes, security research and lessons from the field."
      noun="post" controls={controls} model={model}>
      <ul className="article-index">
        {results.map((post, index) => <li key={post.slug} className="article-index-entry post-entry" data-illustrated={Boolean(post.media)}>
          <PostByline post={post}/>
          <EntryThumbnail entry={post} eager={index === 0}
            sizes="(max-width: 650px) 24vw, clamp(128px, 17vw, 220px)"/>
          <div className="article-index-text">
            <EntryTitle href={`/blog/${post.slug}/`} title={post.title}/>
            <EntrySummary>{post.summary}</EntrySummary>
            <PostTopics post={post}/>
          </div>
        </li>)}
      </ul>
    </Collection>
  </section>;
}

export function PostPage({ post, posts, HtmlContent }: { HtmlContent: typeof Renderer; post: Post; posts: Post[] }) {
  return <article className="journal-article journal-page">
    <div className="article-heading">
      <div className="entry-actions"><CollectionBackLink section="blog"/><ShareLink/></div>
      <PostTopics post={post}/>
      <h1>{post.title}</h1>
      <div className="article-credit">
        <a className="article-author" rel="author" href="/about/">Aman Sanoj</a>
        <PostByline post={post}/>
      </div>
    </div>
    {post.media && <figure className="article-frontispiece">
      <MediaPreview entry={post} variant="feature" eager enlarge sizes="(max-width: 650px) min(90vw, 40svh), min(86vw, 672px)"/>
    </figure>}
    <HtmlContent html={post.content} variant="article"/>
    <RelatedReading post={post} posts={posts}/>
    <EntryNavigation entries={posts} slug={post.slug} section="blog"/>
  </article>;
}

function RelatedReading({ post, posts }: { post: Post; posts: Post[] }) {
  // Immediate neighbours already have their own links below.
  const here = posts.findIndex(entry => entry.slug === post.slug);
  const related = posts.map((entry, index) => {
    const tags = entry.tags?.filter(tag => post.tags?.includes(tag)).length ?? 0;
    // Software spans daily practice and project stories. Only suggest a
    // second build story or an explicit tag match within that broad topic.
    const bothBuilds = [post, entry].every(item => /^Building\s/i.test(item.title));
    const topic = post.topic && entry.topic === post.topic && (post.topic !== 'Software' || bothBuilds);
    return { entry, score: Math.abs(index - here) > 1 ? 2 * tags + (topic ? 1 : 0) : 0 };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
  if (!related.length) return null;
  return <nav className="related-reading" aria-labelledby="related-title">
    <h2 id="related-title">Related reading</h2>
    <ul>{related.map(({ entry }) => <li key={entry.slug}>
      <a href={`/blog/${entry.slug}/`}>{entry.title}</a>
    </li>)}</ul>
  </nav>;
}
