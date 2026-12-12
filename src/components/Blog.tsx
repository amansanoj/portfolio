import type { Post } from '../types';
import { HtmlContent } from './HtmlContent';
import { EntryNavigation } from './EntryNavigation';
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
  return <section className="blog-collection journal-page">
    <div className="collection-heading">
      <h1>Blog</h1>
      <p>Notes on security, software, and the things I learn while building.</p>
    </div>
    {posts.length ? <ul className="article-index">
      {posts.map((post, index) => <li key={post.slug} className="article-index-entry post-entry" data-illustrated={Boolean(post.media)}>
        {post.media && <figure><MediaPreview entry={post} eager={index === 0} enlarge sizes={index === 0 ? '(max-width: 650px) 100vw, (max-width: 1200px) 55vw, 630px' : '(max-width: 650px) 105px, 230px'}/></figure>}
        <div className="article-index-text">
          <PostByline post={post}/>
          <h2><a href={`/blog/${post.slug}/`}>{post.title}</a></h2>
          <p className="post-summary">{post.summary}</p>
        </div>
      </li>)}
    </ul> : <p>No posts yet.</p>}
  </section>;
}

export function PostPage({ post, posts }: { post: Post; posts: Post[] }) {
  return <article className="journal-article journal-page">
    <div className="article-heading">
      <a className="journal-back" href="/blog/">All Posts</a>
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
