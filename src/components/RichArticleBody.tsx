import type { ReactNode } from "react";
import {
  isSafeEditorialLink,
  parseStoredRichDocument,
  type RichBlock,
  type RichInline,
  type RichMark,
} from "@/domain/rich-content";

function renderInline(node: RichInline, key: number): ReactNode {
  if (node.type === "hardBreak") return <br key={key} />;
  const content = (node.marks ?? []).reduce<ReactNode>((current, mark: RichMark, index) => {
    if (mark.type === "bold") return <strong key={index}>{current}</strong>;
    if (mark.type === "italic") return <em key={index}>{current}</em>;
    if (mark.type === "underline") return <u key={index}>{current}</u>;
    if (!isSafeEditorialLink(mark.attrs.href)) return current;
    return (
      <a
        href={mark.attrs.href}
        key={index}
        rel="noopener noreferrer nofollow"
        target="_blank"
        title={mark.attrs.title ?? undefined}
      >
        {current}
      </a>
    );
  }, node.text);
  return <span key={key}>{content}</span>;
}

function renderBlock(node: RichBlock, key: number): ReactNode {
  switch (node.type) {
    case "paragraph":
      return <p key={key}>{node.content?.map(renderInline)}</p>;
    case "heading": {
      const headingContent = node.content?.map(renderInline);
      return node.attrs.level === 2
        ? <h2 key={key}>{headingContent}</h2>
        : <h3 key={key}>{headingContent}</h3>;
    }
    case "bulletList":
      return <ul key={key}>{node.content.map(renderBlock)}</ul>;
    case "orderedList":
      return <ol key={key}>{node.content.map(renderBlock)}</ol>;
    case "listItem":
      return <li key={key}>{node.content.map(renderBlock)}</li>;
    case "blockquote":
      return <blockquote key={key}>{node.content.map(renderBlock)}</blockquote>;
    case "image":
      return (
        <figure className={`article-image align-${node.attrs.alignment}`} key={key}>
          <img alt={node.attrs.alt} src={node.attrs.src} />
          {(node.attrs.caption || node.attrs.credit) && (
            <figcaption>
              {node.attrs.caption && <span>{node.attrs.caption}</span>}
              {node.attrs.credit && <small>Crédito: {node.attrs.credit}</small>}
            </figcaption>
          )}
        </figure>
      );
  }
}

export function RichArticleBody({ body }: { body: string }) {
  const document = parseStoredRichDocument(body);
  if (document) {
    return <div className="rich-article-body">{document.content.map(renderBlock)}</div>;
  }
  return (
    <div className="rich-article-body">
      {body.split(/\r?\n\r?\n/).filter(Boolean).map((paragraph, index) => (
        <p key={`${index}-${paragraph}`}>{paragraph}</p>
      ))}
    </div>
  );
}
