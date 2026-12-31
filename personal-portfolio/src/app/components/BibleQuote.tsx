import { verse } from '../content';

export default function BibleQuote() {
  return (
    <p className="text-center max-w-xl mt-4 font-serif italic">
      {verse.text} {verse.reference}
    </p>
  );
}
