import React, { useMemo } from 'react';
import katex from 'katex';

export const KaTeXComponent = ({ math, displayMode = true, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math || '', {
        displayMode,
        throwOnError: false
      });
    } catch (error) {
      console.error('KaTeX rendering error:', error);
      return `<span class="text-red-400 font-mono text-sm">${math}</span>`;
    }
  }, [math, displayMode]);

  return (
    <div 
      className={`katex-wrapper inline-block ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
