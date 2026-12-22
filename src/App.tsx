import type { CSSProperties } from 'react';
import { coverWidth, coverHeight } from './lib/cover-format';
import { longRead } from './lib/reading';
import rawPosts from './generated/posts.json';
import rawProjects from './generated/projects.json';
import type { Post, Project } from './types';
import { JournalHeader, JournalFooter } from './components/JournalShell';
import { ImageViewerProvider } from './components/ImageViewer';
import { BottomBlur } from './components/ReadingEffects';

const coverStyle = { '--cover-ratio': coverWidth / coverHeight } as CSSProperties;

export const posts = rawPosts as Post[];
export const projects = rawProjects as Project[];

export function route(path: string) {
  const clean = path.replace(/index\.html$/, '').replace(/\/$/, '') || '/';
  return {
    home: clean === '/',
    about: clean === '/about',
    sitemap: clean === '/sitemap',
    list: clean === '/blog',
    projectList: clean === '/projects',
    project: projects.find(p => clean === `/projects/${p.slug}`),
    post: posts.find(p => clean === `/blog/${p.slug}`),
  };
}

// Resolve the same page before renderToString and hydrateRoot so the initial
// HTML always has its full content, with no loading boundary to replace.
async function loadPage(page: ReturnType<typeof route>) {
  if (page.home) {
    const { Home } = await import('./components/Home');
    return <Home projects={projects} posts={posts}/>;
  }
  if (page.about) {
    const { About } = await import('./components/About');
    return <About/>;
  }
  if (page.sitemap) {
    const { Sitemap } = await import('./components/Sitemap');
    return <Sitemap projects={projects} posts={posts}/>;
  }
  if (page.projectList || page.project) {
    const [{ ProjectDirectory, ProjectPage }, renderer] = await Promise.all([
      import('./components/Projects'),
      page.project ? import('./components/HtmlContent') : null,
    ]);
    return page.project
      ? <ProjectPage HtmlContent={renderer!.HtmlContent} project={page.project} projects={projects}/>
      : <ProjectDirectory projects={projects}/>;
  }
  if (page.list || page.post) {
    const [{ BlogDirectory, PostPage }, renderer] = await Promise.all([
      import('./components/Blog'),
      page.post ? import('./components/HtmlContent') : null,
    ]);
    return page.post ? <PostPage HtmlContent={renderer!.HtmlContent} post={page.post} posts={posts}/> : <BlogDirectory posts={posts}/>;
  }
  const { NotFound } = await import('./components/NotFound');
  return <NotFound/>;
}

export async function loadApp(path: string) {
  const page = route(path);
  const entry = page.post ?? page.project;
  const [content, progress] = await Promise.all([
    loadPage(page),
    entry && longRead(entry.content) ? import('./components/ReadingProgress') : null,
  ]);
  return <ImageViewerProvider>
    <div className="site-shell" style={coverStyle}>
      <a className="skip" href="#main">Skip to Content</a>
      <JournalHeader path={path}/>
      <main id="main">{content}</main>
      <JournalFooter projects={projects} posts={posts}/>
    </div>
    {entry && <BottomBlur/>}
    {progress && <progress.ReadingProgress/>}
  </ImageViewerProvider>;
}
