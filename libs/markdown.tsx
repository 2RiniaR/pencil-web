import { marked } from "marked";
import { DomUtils } from "htmlparser2";
import hljs from "highlight.js";
import "highlight.js/styles/hybrid.css";
import parse, { Element, HTMLReactParserOptions, domToReact, DOMNode } from "html-react-parser";
import sanitizeHtml from "sanitize-html";
import Image from "next/image";
import { processEmbeds, hasTwitterEmbed } from "./embed";
import styles from "~/components/ArticleBody.module.scss";

const parseMarkdownContent = (content: string) => {
  const cleanedContent = sanitizeHtml(content, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "iframe",
      "figure",
      "figcaption",
      "picture",
      "source",
      "video",
      "audio"
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["class", "id", "style", "data-*"],
      img: ["src", "alt", "width", "height", "loading"],
      iframe: ["src", "width", "height", "frameborder", "allow", "allowfullscreen", "title"],
      a: ["href", "target", "rel"],
      video: ["src", "controls", "width", "height"],
      audio: ["src", "controls"],
      source: ["src", "type"],
      blockquote: ["class", "data-*"]
    },
    allowedIframeHostnames: ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"]
  });

  const options: HTMLReactParserOptions = {
    replace: (domNode) => {
      if (domNode instanceof Element) {
        if (domNode.name === "pre") {
          const [code] = domNode.children;
          if (!(code instanceof Element) || code.name !== "code") return;
          const [language, filename] = (code.attribs.class ?? "").replace(/^language-/, "").split(":");
          if (!language) return;
          const text = DomUtils.textContent(code);
          const highlighted = hljs.getLanguage(language)
            ? hljs.highlight(text, { language })
            : hljs.highlightAuto(text);
          const block = (
            <pre>
              <code className={code.attribs.class}>{parse(highlighted.value)}</code>
            </pre>
          );
          return filename ? (
            <div className={styles.fileRoot}>
              <span className={styles.filename}>{filename}</span>
              {block}
            </div>
          ) : (
            block
          );
        }

        if (domNode.name === "img") {
          const { src, alt, width, height, class: className } = domNode.attribs;

          if (!src) return;

          // リンクカードの画像は外部URLのためそのまま表示
          if (className === "link-card-image") {
            return;
          }

          const imgWidth = width ? parseInt(width, 10) : 800;
          const imgHeight = height ? parseInt(height, 10) : 600;

          return (
            <span className="article-image-wrapper" style={{ display: "block", cursor: "zoom-in" }}>
              <Image
                src={src}
                alt={alt || ""}
                width={imgWidth}
                height={imgHeight}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                style={{ width: "100%", height: "auto" }}
              />
            </span>
          );
        }

        if (domNode.name === "a") {
          const href = domNode.attribs.href;
          const isExternal = href?.startsWith("http");
          return (
            <a
              className={domNode.attribs.class}
              href={href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
            >
              {domToReact(domNode.children as DOMNode[], options)}
            </a>
          );
        }
      }
    }
  };

  return parse(cleanedContent, options);
};

export type RenderMarkdownResult = {
  content: React.ReactNode;
  hasTwitterEmbed: boolean;
};

export async function renderMarkdown(markdown: string, slug: string): Promise<RenderMarkdownResult> {
  const processedMarkdown = markdown.replace(/!\[([^\]]*)\]\(\.\/([^)]+)\)/g, (_, alt, relativePath) => {
    return `![${alt}](/blog/${slug}/${relativePath})`;
  });

  const html = await marked(processedMarkdown);
  const embedProcessedHtml = await processEmbeds(html);

  return {
    content: parseMarkdownContent(embedProcessedHtml),
    hasTwitterEmbed: hasTwitterEmbed(embedProcessedHtml)
  };
}
