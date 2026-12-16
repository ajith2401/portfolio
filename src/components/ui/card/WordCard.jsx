// src/components/ui/WordCard.jsx
import { Star } from 'lucide-react';

const WordCard = ({ author, content, rating = 5, date }) => (
  // <div className="glass-card shimmer premium-border glow-on-hover glass-card-light shimmer-light premium-border-light glow-on-hover-light p-4 sm:p-6 transition-colors">
   <div className="clean-container rounded-lg overflow-hidden group transition-all duration-300
   hover:shadow-[var(--card-hover-shadow)] 
   hover:translate-y-[var(--card-hover-transform)]
   cursor-pointer">
   <div className="flex gap-1 mb-4">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 sm:w-4 sm:h-4 ${i < rating ? 'text-yellow-400' : 'text-[var(--text-muted)]'}`}
          fill={i < rating ? 'currentColor' : 'none'}
        />
      ))}
    </div>
    <p className="text-sm text-[var(--text-secondary)] mb-4">{content}</p>
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
      <p className="text-xs sm:text-sm text-[var(--text-muted)]">{author}</p>
      {date && <p className="text-xs text-[var(--text-secondary)]">{date}</p>}
    </div>
  </div>
);

export default WordCard;