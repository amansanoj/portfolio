import { ArrowUpRight } from '@phosphor-icons/react';
import { Collection, titleSort, useCollection, type CollectionControl } from './Collection';
import type { Post } from '../types';
import { HtmlContent } from './HtmlContent';
import { CollectionBackLink, EntryNavigation } from './EntryNavigation';
import { MediaPreview } from './MediaPreview';

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dateLabel = (date: string) => dateFormat.format(new Date(date));

function PostByline({ post }: { post: Post }) {
  return <div className="post-byline journal-meta">
    <time className="post-date" dateTime={post.date}>{dateLabel(post.date)}</time>
    <span>{post.readingMinutes} min read</span>
  </div>;
}

export function BlogDirectory({ posts }: { posts: Post[] }) {
  const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
  const controls: CollectionControl[] = [
    { key: 'year', label: 'Year', options: [{ value: '', label: 'All years' }, ...years.map(year => ({value: year, label: year}))] },
    { key: 'sort', label: 'Sort', options: [{value: 'newest', label: 'Newest'}, {value: 'oldest', label: 'Oldest'}, titleSort] },
  ];
  const model = useCollection(posts, controls, (post, state) => !state.get('year') || post.date.startsWith(state.get('year')!),
    post => [post.summary, dateLabel(post.date), post.content.replace(/<[^>]*>/g, ' ')], 'oldest');
  const { results } = model;
  return <section className="blog-collection journal-page">
    <Collection title="Blog" description="Notes on security, software, and the things I learn while building."
      noun="post" controls={controls} model={model}>
      <ul className="article-index">
      {results.map((post, index) => <li key={post.slug} className="article-index-entry post-entry" data-illustrated={Boolean(post.media)}>
        {post.media && <figure><MediaPreview entry={post} eager={index === 0} enlarge sizes={index === 0 ? '(max-width: 650px) 100vw, (max-width: 1200px) 55vw, 630px' : '(max-width: 650px) 105px, 230px'}/></figure>}
        <div className="article-index-text">
          <PostByline post={post}/>
          <h2><a href={`/blog/${post.slug}/`}>{post.title} <ArrowUpRight aria-hidden="true"/></a></h2>
          <p className="post-summary">{post.summary}</p>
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
    </div>
    {post.media && <figure className="article-frontispiece">
      <MediaPreview entry={post} variant="feature" eager enlarge sizes="(max-width: 1000px) 100vw, 900px"/>
    </figure>}
    <div className="post-body"><HtmlContent html={post.content} blog/></div>
    <EntryNavigation entries={posts} slug={post.slug} section="blog"/>
  </article>;
}
