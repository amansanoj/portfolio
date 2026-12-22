import rawPosts from '../generated/posts.json';
import rawProjects from '../generated/projects.json';
import type { Post, Project } from '../types';

export const posts = rawPosts as Post[];
export const projects = rawProjects as Project[];
