import type { MDXComponents } from 'mdx/types';

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: (props) => <h2 className="mt-6 mb-2 text-xl font-semibold tracking-tight" {...props} />,
    h3: (props) => <h3 className="mt-5 mb-2 text-lg font-semibold" {...props} />,
    p: (props) => <p className="mb-3 leading-relaxed" {...props} />,
    a: (props) => <a className="text-[color:var(--accent)] underline underline-offset-2" {...props} />,
    ul: (props) => <ul className="mb-3 ml-5 list-disc space-y-1" {...props} />,
    ol: (props) => <ol className="mb-3 ml-5 list-decimal space-y-1" {...props} />,
    blockquote: (props) => (
      <blockquote className="my-4 border-l-2 border-[color:var(--rule)] pl-4 italic text-[color:var(--muted)]" {...props} />
    ),
    ...components,
  };
}
