# Terminal Portfolio

Terminal Portfolio is a version of my portfolio that runs in a terminal over SSH. It’s written in Go, with Wish handling the SSH session and Bubble Tea handling the keyboard-driven interface.

## Browsing over SSH

The number keys switch between Home, About, Projects, Certifications, Contact and Status. Arrow keys move through items or scroll the current view. Enter shows the link for a selected item when there is one, and `q` closes the session. Lip Gloss handles terminal styling and layout.

```mermaid
flowchart TB
  accTitle: SSH session and content
  accDescr: The SSH client connects to Wish. Bubble Tea handles input and draws the terminal views with project and certification records from the Notion content store.
  A["SSH client"] --> B["Wish server"] --> C["Bubble Tea model"] --> D["Terminal views"]
  E["Notion content store"] support_feed@--> C
  class A,B,C,D core
  class E supporting
```

## Where the content lives

When configured with a Notion integration, the server periodically fetches the projects and certifications into a shared snapshot. The About and Contact views use content defined in Go.

The SSH demo hostname listed in the repository doesn’t currently resolve in public DNS. The [local setup instructions](https://github.com/amansanoj/tui-portfolio#local-development) explain how to run a copy.
