import React from 'react';
import { LESSONS, LessonBlock } from '../../data/lessons';

// Trasforma **testo** in grassetto e `testo` in dato monospace, senza HTML grezzo.
const inline = (text: string): React.ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <span key={i} className="mono-inline">{part.slice(1, -1)}</span>;
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });

const Block: React.FC<{ b: LessonBlock }> = ({ b }) => {
  switch (b.type) {
    case 'h':
      return <h4 className="lesson-h">{inline(b.text)}</h4>;
    case 'p':
      return <p>{inline(b.text)}</p>;
    case 'ul':
      return (
        <ul>
          {b.items.map((it, i) => (
            <li key={i}>{inline(it)}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol>
          {b.items.map((it, i) => (
            <li key={i}>{inline(it)}</li>
          ))}
        </ol>
      );
    case 'formula':
      return <p className="lesson-formula">{inline(b.text)}</p>;
    case 'note':
      return <div className="callout">{inline(b.text)}</div>;
    case 'table':
      return (
        <div className="table-wrap">
          <table className="gt-table">
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
};

// Testo di teoria di una sezione: va subito sotto il titolo e sopra il widget che lo mette in pratica.
export const Lesson: React.FC<{ id: string }> = ({ id }) => {
  const blocks = LESSONS[id];
  if (!blocks) return null;
  return (
    <div className="prose lesson">
      {blocks.map((b, i) => (
        <Block key={i} b={b} />
      ))}
    </div>
  );
};
