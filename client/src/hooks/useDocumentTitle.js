import { useEffect } from 'react';

// Sets <title> and meta description per page for SEO.
export default function useDocumentTitle(title, description) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title ? `${title} | AMP TRAVELS` : 'AMP TRAVELS | Your Journey, Our Responsibility';

    let meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    if (description && meta) meta.setAttribute('content', description);

    return () => {
      document.title = previousTitle;
      if (meta && previousDescription) meta.setAttribute('content', previousDescription);
    };
  }, [title, description]);
}
