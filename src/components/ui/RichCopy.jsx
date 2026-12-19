import { Fragment } from 'react';

/**
 * Renders structured inline segments containing plain text, italic emphasis, and line breaks.
 */
export default function RichCopy({ segments }) {
  return segments.map((segment, index) => {
    if (segment.br) {
      return <br key={`br-${index}`} />;
    }
    if (segment.em) {
      return <em key={`em-${index}`}>{segment.em}</em>;
    }
    return <Fragment key={`txt-${index}`}>{segment.text}</Fragment>;
  });
}
