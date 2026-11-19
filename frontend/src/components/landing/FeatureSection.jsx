import '../../styles/feature-section.css'

export default function FeatureSection() {
  return (
    <section
      id="workflow"
      className="feature-showcase-section"
      data-nav-theme="dark"
      aria-labelledby="workflow-heading"
    >
      <div className="feature-showcase-inner">
        {/* Section Heading & Description */}
        <div className="section-head-light feature-header">
          <h2 id="workflow-heading">Workflow</h2>
          <p>
            Experience a streamlined interface engineered to connect your knowledge, execute deep semantic search, and synthesize accurate answers with zero friction.
          </p>
        </div>

        {/* Feature Image Card with Border None & No Hover */}
        <div className="feature-image-card">
          <img
            src="/assets/feture.webp"
            alt="Butterfly Workflow Architecture"
            loading="lazy"
            decoding="async"
            className="feature-showcase-img"
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
          />
        </div>
      </div>
    </section>
  )
}
