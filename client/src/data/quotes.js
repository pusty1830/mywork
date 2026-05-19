const quotes = [
  { q: 'Discipline is choosing between what you want now and what you want most.', a: 'Abraham Lincoln' },
  { q: 'The secret of getting ahead is getting started.', a: 'Mark Twain' },
  { q: "Don't count the days, make the days count.", a: 'Muhammad Ali' },
  { q: 'Small daily improvements over time lead to stunning results.', a: 'Robin Sharma' },
  { q: 'You do not rise to the level of your goals. You fall to the level of your systems.', a: 'James Clear' },
  { q: 'The best way out is always through.', a: 'Robert Frost' },
  { q: 'Energy and persistence conquer all things.', a: 'Benjamin Franklin' },
  { q: 'Action is the foundational key to all success.', a: 'Pablo Picasso' },
  { q: 'Focus on being productive instead of busy.', a: 'Tim Ferriss' },
  { q: 'You are what you do, not what you say you’ll do.', a: 'Carl Jung' },
  { q: 'Compound interest is the eighth wonder of the world.', a: 'Albert Einstein' },
  { q: 'The future depends on what you do today.', a: 'Mahatma Gandhi' },
  { q: 'Quality is not an act, it is a habit.', a: 'Aristotle' },
  { q: 'Done is better than perfect.', a: 'Sheryl Sandberg' }
];

export function quoteForToday(date = new Date()) {
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  return quotes[dayOfYear % quotes.length];
}
