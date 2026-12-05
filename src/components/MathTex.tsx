import { useMemo } from 'react';
import katex from 'katex';

interface MathTexProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathTex({ latex, display = false, className = '' }: MathTexProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        output: 'htmlAndMathml',
        // \htmlClass нужен, чтобы пометить пропуски в диктанте.
        trust: (context) => context.command === '\\htmlClass',
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  return (
    <span
      className={`math-tex ${display ? 'math-tex--display' : 'math-tex--inline'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
