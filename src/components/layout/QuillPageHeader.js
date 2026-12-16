// src/components/layout/SharedContentHeader.jsx
'use client';
import CoverImage from '@/components/ui/CoverImage';
import { resolveCoverSrc } from '@/lib/cover-src';
import ShareButtons from './ShareButtons';

const SharedContentHeader = ({ content, contentType }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    try {
      return new Date(dateString).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }); 
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  // Get appropriate content values based on content type
  const title = content?.title || "Title";
  const category = contentType === 'TechBlog' 
    ? (content?.category ? content.category.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'TechBlog')
    : (content?.category ? content.category.charAt(0).toUpperCase() + content.category.slice(1) : 'Article');
  const rawImageUrl = resolveCoverSrc(content?.images, ['large', 'medium', 'small']);
  // Remap legacy c_fill to c_limit to ensure full aspect ratio is preserved and title text is never cropped
  const imageUrl = rawImageUrl && rawImageUrl.includes('/upload/')
    ? rawImageUrl.replace(/w_\d+,h_\d+,c_fill/g, 'w_1200,c_limit').replace(/c_fill/g, 'c_limit')
    : rawImageUrl;
  const publishDate = formatDate(content?.publishedAt || content?.createdAt);

  return (
    <header className="ink-dh">
      <div className="ink-dh-text">
        <p className="ink-dh-meta">
          {category}
          {publishDate && <span>{publishDate}</span>}
        </p>
        <h1 className="ink-dh-title">{title}</h1>
        {contentType === 'TechBlog' && content?.subtitle && (
          <p className="ink-dh-sub">{content.subtitle}</p>
        )}
        {contentType === 'TechBlog' && (content?.author?.name || content?.readTime) && (
          <p className="ink-dh-byline">
            {content?.author?.name}
            {content?.author?.name && content?.readTime ? ', ' : ''}
            {content?.readTime ? `${content.readTime} min read` : ''}
          </p>
        )}
        <div className="ink-dh-share">
          <ShareButtons />
        </div>
      </div>
      {imageUrl && (
        <div className="ink-dh-media">
          <CoverImage
            src={imageUrl}
            title={title}
            category={category}
            priority
            sizes="(max-width: 1024px) 100vw, 420px"
            imgClassName="object-contain"
          />
        </div>
      )}
    </header>
  );
};

export default SharedContentHeader;