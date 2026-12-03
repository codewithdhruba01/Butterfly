import React from "react";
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
      "You can upload PDF, DOCX, PPT, PPTX, TXT, and image files, add an HTTP or HTTPS page, and import supported PDF, TXT, presentations, and Google Docs/Slides content from Google Drive. The extracted text is chunked and stored in the application's Chroma collection for retrieval.",
  },
  {
    question: "How does Butterfly cite sources and reduce unsupported answers?",
    answer:
      "Butterfly asks the model to answer from top-ranked document passages and returns the retrieved source excerpts with the response. Citation buttons let you inspect that evidence, but you should still verify important claims against the original document.",
  },
  {
    question: "What is hybrid search and why does it outperform pure vector search?",
    answer:
      "Dense vector embeddings excel at broad conceptual semantics but often miss exact technical terms, product IDs, or financial figures. Butterfly pairs dense vector retrieval with BM25 sparse lexical search and fuses them using Reciprocal Rank Fusion (RRF) and cross-encoder reranking for maximum precision.",
  },
  {
    question: "Is chat memory and document data isolated per session?",
    answer:
      "Yes. Threads, messages, memory, sources, and retrieval are scoped to the authenticated user. Multi-turn context stays within the selected thread, and you can clear or delete a conversation at any time.",
  },
  {
    question: "Where is data stored and processed?",
    answer:
      "Document vectors and application metadata are stored by the configured Chroma and SQL backends. Answer generation uses the configured model provider, so retrieved context may be sent to that provider; the current application is not an air-gapped deployment by default.",
  },
  {
    question: "How does Butterfly handle document structure?",
    answer:
      "Butterfly extracts text, tables, and speaker notes from PDF, DOCX, PPT, PPTX, and TXT documents and preserves page/slide metadata where available. Scanned PDFs and image slides can use OCR before indexing, and spreadsheet ingestion is not currently supported.",
  },
  {
    question: "How do you benchmark and evaluate retrieval quality?",
    answer:
      "Butterfly includes a RAGAS evaluation command for Faithfulness, Answer Relevancy, and Context Precision. It can enforce minimum thresholds against a versioned domain test dataset before a release.",
  },
];

export default function FrequentlyAskedQuestions({
  badge = "A little more detail",
  title = "Good questions.\nClear answers.",
  description = "",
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
        {/* Header: Kicker + Headline */}
        <div className="faq-header">
          {badge && <span className="faq-kicker">{badge}</span>}

          <h2 className="faq-headline">
            {typeof title === "string" && title.includes("\n") ? (
              title.split("\n").map((line, idx) => (
                <React.Fragment key={idx}>
                  {line}
                  {idx === 0 && <br />}
                </React.Fragment>
              ))
            ) : title === "Common questions, clear answers." ? (
              <>
                Good questions.<br />Clear answers.
              </>
            ) : (
              title
            )}
          </h2>

          {description && (
            <p className="faq-desc">
              {description}
              {supportEmail && (
                <>
                  <br />
                  <a href={`mailto:${supportEmail}`} className="faq-email-link">
                    {supportEmail}
                  </a>
                </>
              )}
            </p>
          )}
        </div>

        {/* Accordion list */}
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
