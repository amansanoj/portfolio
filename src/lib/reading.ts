// Count prose and code, excluding HTML attributes and image sizes.
export function longRead(html: string) {
  return html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/, 300).length >= 300;
}
