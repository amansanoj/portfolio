# Editorial guide

Write in Aman's voice. Use first person for experiences and decisions he has documented or confirmed. Name collaborators where a shared account supports it. Start with what happened or what the project does. Prefer specific verbs and familiar words. Skip claims about innovation, scale, reliability or impact unless the evidence supports that wording.

## Evidence

- Check the implementation, release record or primary documentation behind technical claims. Pin repository evidence to a commit when describing a particular revision. A configuration file establishes configuration. Deployment records, usage and measurements need their own evidence.
- Attribute personal recollections and third-party reports to their sources. Ask Aman about missing dates, roles, motivation and outcomes. Keep unresolved details in a private review ledger and omit them from the site until confirmed.
- Link to the original source where it helps the reader. Add a sources section when several references are useful. Verify the destination and keep private links, credentials, personal data and disclosure reproduction details out of published content.

## Projects and posts

Open a case study with a short description of the project. Explain one or two implementation details that help a reader understand it. Include background, limitations or current status where the record supports them. Link to the source for setup and API detail.

Choose the structure for each post. A learning note can be short. A retrospective can follow events in order. A technical post should distinguish observations from explanations. Give experiments their actual conditions and units. For disclosures, state the observed scope and reporting chronology with care.

## Markdown and media

- Begin with one H1 and use sentence-case H2s and H3s in order. Keep paragraphs readable and use lists or tables where they make steps or data easier to scan.
- Fence code with its language and check each example. Use descriptive link text and preserve existing canonical page URLs.
- Use HTML `<b>` for ordinary bold. Markdown `**strong**` renders with an accent marker. Reserve it for a distinction, result or warning that warrants it.
- Use native Mermaid fences with an accessible title and description. Use blue core nodes and normal connectors, gold supporting relationships and dashed blue corrective paths as defined in the [design system](docs/design-system.md).
- Inspect an image before writing alt text. Describe what it shows, and add a caption only if it provides context beyond the description.

## Metadata and publication

Reuse the collection's existing categories, topics and tag vocabulary. List technologies a reader needs to understand the project. A project completion month needs its own evidence. Repository activity dates describe commits. Keep historically recorded dates and public slugs unless a documented correction is approved.

Write a concise Markdown H1 that stands alone in a listing and on a publication image. Keep the folder name and date when renaming an article. Use one optional `description` in `post.json` or `project.json` when the first paragraph is too long or needs more context. Otherwise its plain text becomes the description. The same wording appears in search, directories, social metadata, structured data and the entry’s image. Check the [Studio refresh instructions](README.md#brand-assets) before publishing. If text overflows, edit the source wording and regenerate the image.

Use the actual change date for new commits so the build can derive entry and sitemap modification dates from history.

Research and record evidence before drafting. Resolve open questions with Aman, check the draft against the sources again, and build and inspect the rendered pages in both themes and at mobile and desktop widths. Run the repository's regression checks and get final approval before publishing.
