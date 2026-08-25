import { useEffect } from "react";

interface SeoOptions {
  title: string;
  description?: string;
  canonical?: string;
  noindex?: boolean;
}

function setMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

// No SSR in this SPA, so search engines only see what's set here after JS
// runs — fine for this platform's needs, but if deep SEO indexing of every
// lesson becomes critical later, consider server-rendering the lesson route.
export function useSeo({ title, description, canonical, noindex }: SeoOptions) {
  useEffect(() => {
    document.title = `${title} · Concept of Mechanical Engineering by S M`;
    if (description) {
      setMeta("description", description);
      setMeta("og:description", description, "property");
    }
    setMeta("og:title", title, "property");
    setMeta("og:type", "website", "property");
    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", canonical);
    }
    setMeta("robots", noindex ? "noindex, nofollow" : "index, follow");
  }, [title, description, canonical, noindex]);
}
