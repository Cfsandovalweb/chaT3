import { Helmet } from "react-helmet-async";

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  image?: string;
  type?: string;
}

export const SEO = ({ title, description, canonical, image, type = "website" }: SEOProps) => {
  const url = canonical || (typeof window !== 'undefined' ? window.location.href : undefined);
  const img = image || "https://lovable.dev/opengraph-image-p98pqg.png";
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {url && <link rel="canonical" href={url} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={img} />
    </Helmet>
  );
};

export default SEO;
