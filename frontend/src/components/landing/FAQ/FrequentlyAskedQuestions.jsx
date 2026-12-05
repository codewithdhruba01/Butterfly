import React from "react";
import { Link } from "react-router-dom";
import "./faq.css";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

export const defaultFAQs = [
  {
    question: "What data sources can I connect to Butterfly?",
    answer:
      "You can upload PDF, DOCX, PPT, PPTX, TXT, and image files, index public HTTP/HTTPS web pages, and import supported documents, presentations, or Google Docs/Slides directly from Google Drive.",
  },
  {
    question: "How does Butterfly cite sources and prevent hallucinations?",
    answer:
      "Every answer is synthesized from top-ranked passages in your indexed files and returned with inline numbered citations [1], [2], [3]. Hovering any badge or expanding the sources tray lets you inspect exact excerpts and verify claims.",
  },
  {
    question: "How does Hybrid Search with RRF and reranking work?",
    answer:
      "Butterfly combines dense vector embeddings with BM25 keyword search, merges candidates using Reciprocal Rank Fusion (RRF), and applies cross-encoder reranking so both semantic concepts and exact IDs or metrics rank accurately.",
  },
  {
    question: "Are my chats, projects, and documents isolated per account?",
    answer:
      "Yes. Your Chroma document collection, SQL metadata, chat threads, and memory are strictly scoped to your authenticated account, and you can organize chats into custom project folders or clear session memory anytime.",
  },
  {
    question: "How does Butterfly handle slides, tables, and scanned documents?",
    answer:
      "Butterfly extracts slide text, Markdown tables, and speaker notes from PPT/PPTX, PDF, and DOCX files while preserving page and slide metadata. Scanned PDFs and image slides can also fall back to OCR before indexing.",
  },
  {
    question: "How do you benchmark and evaluate retrieval quality?",
    answer:
      "Butterfly includes a built-in RAGAS evaluation pipeline measuring Faithfulness, Answer Relevancy, and Context Precision so retrieval quality can be verified against domain test sets before deployment.",
  },
];

export default function FrequentlyAskedQuestions({
  badge = "FAQs",
  title = "Frequently Asked\nQuestions",
  description = "",
  ctaTitle = "Explore Butterfly live",
  ctaDescription = "Upload documents, connect Google Drive, and inspect verified source citations directly inside the workspace.",
  ctaLabel = "Open Workspace",
  ctaTo = "/chat",
  data = defaultFAQs,
  className = "",
  supportEmail = "",
}) {
  return (
    <section
      id="faq"
      className={`faq-root-section ${className}`.trim()}
      data-nav-theme="dark"
      aria-label="Frequently Asked Questions"
    >
      <div className="faq-container">
        {/* Left Column: Kicker + Headline + CTA Card */}
        <div className="faq-left-col">
          <div className="faq-header">
            {badge && (
              <span className="faq-kicker">
                <span className="faq-kicker-dot" aria-hidden="true" />
                <span>{badge}</span>
              </span>
            )}

            <h2 className="faq-headline">
              {typeof title === "string" && title.includes("\n") ? (
                title.split("\n").map((line, idx) => (
                  <React.Fragment key={idx}>
                    {line}
                    {idx === 0 && <br />}
                  </React.Fragment>
                ))
              ) : (
                title
              )}
            </h2>
          </div>

          <div className="faq-cta-card">
            <div className="faq-cta-avatar" aria-hidden="true">
              <img src="/butterflylogo.png" alt="" />
            </div>

            <h3 className="faq-cta-title">{ctaTitle}</h3>

            <p className="faq-cta-desc">
              {description || ctaDescription}
              {supportEmail && (
                <>
                  <br />
                  <a href={`mailto:${supportEmail}`} className="faq-email-link">
                    {supportEmail}
                  </a>
                </>
              )}
            </p>

            <Link to={ctaTo} className="faq-cta-btn">
              {ctaLabel}
            </Link>
          </div>
        </div>

        {/* Right Column: Stacked Dark Rounded Accordion Cards */}
        <div className="faq-accordion-wrap">
          <Accordion type="single" collapsible defaultValue="item-0">
            {data.map((item, index) => (
              <AccordionItem key={`faq-${index}`} value={`item-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
