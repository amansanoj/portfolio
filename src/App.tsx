import { BlogDirectory, PostPage } from './components/Blog';
export { dateLabel } from './components/Blog';
import rawPosts from './generated/posts.json';
import rawProjects from './generated/projects.json';
import { ProjectDirectory, ProjectPage } from './components/Projects';
import type { Post, Project } from './types';
import { JournalHeader, JournalFooter } from './components/JournalShell';
import { ImageViewerProvider } from './components/ImageViewer';
import { BottomBlur, ReadingProgress } from './components/ReadingEffects';
import { NotFound } from './components/NotFound';
import { Home } from './components/Home';
import { About } from './components/About';
export const posts=rawPosts as Post[];
export const projects=rawProjects as Project[];
export function route(path:string){const clean=path.replace(/index\.html$/,'').replace(/\/$/,'')||'/';return {home:clean==='/',about:clean==='/about',list:clean==='/blog',projectList:clean==='/projects',project:projects.find(p=>clean===`/projects/${p.slug}`),post:posts.find(p=>clean===`/blog/${p.slug}`)};}
export function App({path}:{path:string}) {
 const page=route(path);
 return <ImageViewerProvider><div className="site-shell"><a className="skip" href="#main">Skip to Content</a><JournalHeader path={path}/>
 <main id="main">
 {page.home ? <Home projects={projects} posts={posts}/>
   : page.about ? <About projects={projects}/>
   : page.projectList ? <ProjectDirectory projects={projects}/>
   : page.project ? <ProjectPage project={page.project} projects={projects}/>
   : page.list ? <BlogDirectory posts={posts}/>
   : page.post ? <PostPage post={page.post} posts={posts}/>
   : <NotFound/>}
 </main><JournalFooter/></div><BottomBlur/>{(page.post||page.project)&&<ReadingProgress/>}</ImageViewerProvider>;
}
