import type { ReactNode } from 'react';

export function PageMasthead({ title, description, children }: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return <header className="page-masthead">
    <div>
      <h1>{title}</h1>
      <p className="page-lead">{description}</p>
    </div>
    {children}
  </header>;
}
