import { EntryMetadata, EntrySummary, EntryThumbnail, EntryTitle, MetadataLinks } from './CollectionEntry';
import { Collection, compareDate, facet, titleSort, useCollection, type CollectionControl } from './Collection';
import type { Post } from '../types';
import { HtmlContent } from './HtmlContent';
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
    <Collection title="Blog" description="Notes on security, software, and the things I learn while building."
      noun="post" controls={controls} model={model}>
      <ul className="article-index">
        {results.map((post, index) => <li key={post.slug} className="article-index-entry post-entry" data-illustrated={Boolean(post.media)}>
          <EntryThumbnail entry={post} eager={index === 0}
            sizes={index === 0 ? '(max-width: 650px) 100vw, (max-width: 1200px) 55vw, 630px' : '(max-width: 650px) 105px, 230px'}/>
          <div className="article-index-text">
            <PostByline post={post}/>
            <EntryTitle href={`/blog/${post.slug}/`} title={post.title}/>
            <EntrySummary>{post.summary}</EntrySummary>
            <PostTopics post={post}/>
          </div>
        </li>)}
      </ul>
    </Collection>
  </section>;
}

export function PostPage({ post, posts }: { post: Post; posts: Post[] }) {
  return <article className="journal-article journal-page">
    <div className="article-heading">
      <CollectionBackLink section="blog"/>
      <PostByline post={post}/>
      <h1>{post.title}</h1>
      <PostTopics post={post}/>
    </div>
    {post.media && <figure className="article-frontispiece">
      <MediaPreview entry={post} variant="feature" eager enlarge sizes="(max-width: 1000px) 100vw, 900px"/>
    </figure>}
    <div className="post-body"><HtmlContent html={post.content} blog/></div>
    <EntryNavigation entries={posts} slug={post.slug} section="blog"/>
  </article>;
}
