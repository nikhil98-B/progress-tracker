const QUOTES = [
  { text: "You'll never change your life until you change something you do daily.", author: 'John C. Maxwell' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'James Clear' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act but a habit.', author: 'Aristotle' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: "Motivation gets you going, but discipline keeps you growing.", author: 'John C. Maxwell' },
  { text: 'The chains of habit are too weak to be felt until they are too strong to be broken.', author: 'Samuel Johnson' },
];

function quoteForToday() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000
  );
  return QUOTES[dayOfYear % QUOTES.length];
}

export default function QuoteOfDay() {
  const quote = quoteForToday();
  return (
    <div className="quote-box">
      <div className="label-caps">Quote / today</div>
      <p className="quote-text">"{quote.text}"</p>
      <span className="quote-author">— {quote.author}</span>
    </div>
  );
}
