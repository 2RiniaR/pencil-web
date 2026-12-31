import { DomUtils, parseDocument } from "htmlparser2";
import { EmbedType } from "./types";
import { detectEmbedType, isHttpUrl } from "./detector";
import { generateYouTubeEmbed } from "./youtube";
import { generateTwitterEmbed } from "./twitter";
import { generateLinkCardEmbed } from "./linkcard";

/**
 * HTML内の単独URLを検出し、埋め込みHTMLに変換する
 *
 * 単独行にURLのみが含まれる<p>タグを対象とする
 */
export async function processEmbeds(html: string): Promise<string> {
  const document = parseDocument(html);
  const paragraphs = DomUtils.getElementsByTagName("p", document.children);
  await Promise.all(
    paragraphs.map(async (paragraph) => {
      const text = DomUtils.textContent(paragraph).trim();
      if (!isHttpUrl(text)) return;

      const links = DomUtils.getElementsByTagName("a", paragraph.children);
      const url = links.length === 1 ? (links[0].attribs.href ?? text) : text;
      if (!isHttpUrl(url)) return;

      const embed = await generateEmbedHtml(url);
      DomUtils.replaceElement(paragraph, parseDocument(embed).children[0]);
    })
  );
  return DomUtils.getInnerHTML(document);
}

/**
 * URLの種別に応じた埋め込みHTMLを生成する
 */
async function generateEmbedHtml(url: string): Promise<string> {
  const embedType = detectEmbedType(url);

  switch (embedType) {
    case EmbedType.YouTube:
      return generateYouTubeEmbed(url);

    case EmbedType.Twitter:
      return generateTwitterEmbed(url);

    case EmbedType.General:
      return generateLinkCardEmbed(url);
  }
}

/**
 * HTMLにTwitter埋め込みが含まれているかどうかを判定する
 */
export function hasTwitterEmbed(html: string): boolean {
  return html.includes('class="twitter-tweet"') || html.includes('class="embed-twitter"');
}
