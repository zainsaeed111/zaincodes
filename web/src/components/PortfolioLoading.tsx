import { BrandLogo } from "@/components/brand/BrandLogo";

export default function PortfolioLoading() {
  return (
    <main className="section" role="status" aria-label="Loading page">
      <div className="container">
        <BrandLogo asLink={false} showText={false} size="sm" />
        <span className="skeleton-block skeleton-title" aria-hidden />
        <div className="skeleton-grid" aria-hidden>
          {[1, 2].map((card) => <div className="skeleton-card" key={card}>
            <span className="skeleton-block skeleton-media" />
            <span className="skeleton-block" />
            <span className="skeleton-block" />
          </div>)}
        </div>
      </div>
    </main>
  );
}
