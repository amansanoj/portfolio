import type { Post } from '../types';
import { ViewableImage } from './ImageViewer';

export function PostPreview({ post, sizes }: { post: Post; sizes: string }) {
  const base = `/blog/${post.slug}/`;
  return <div className="post-preview">
    {post.cover
      ? <ViewableImage
          thumbnail
          className="post-cover-preview"
          src={`${base}preview-480.webp`}
          srcSet={`${base}preview-480.webp 480w, ${base}preview-960.webp 960w`}
          sizes={sizes}
          fullSrc={`${base}${post.cover}`}
          width={480}
          height={270}
          alt={`${post.title} - cover image`}
          loading="lazy"
        />
      : <div className="post-preview-type" aria-hidden="true">{post.title}</div>}
  </div>;
}
