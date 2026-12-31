# りにあの自由時間

[www.2riniar.com](https://www.2riniar.com/)で公開しているNext.jsのブログです。記事と画像はこのリポジトリで管理します。起動にCMSのAPIキーや.envは不要です。

## 手元で読む

Node.js 26系とnpmを使います。nvmを使っている場合、初回はプロジェクトのルートで次のコマンドを実行します。

```sh
nvm install
npm ci
npm run dev
```

[localhost:3000](http://localhost:3000/)で確認できます。新しいターミナルでは`nvm use`で26系に切り替えてから`npm run dev`で起動します。依存関係が変わったときは起動前に`npm ci`を実行します。

## 記事を書く

たとえば`blog/013_example/main.md`を作ると、記事のURLは`/pages/013_example`になります。画像は同じフォルダの`img/`に置きます。

```md
---
title: "記事タイトル"
description: "一覧に表示する説明"
type: "sky"
thumbnail: "./img/thumbnail.png"
publishedAt: "2026-12-31"
---

本文

![画像の説明](./img/example.png)
```

- `type`は見出しの色です。`blue`、`green`、`sky`、`white`、`yellow`から選べます。
- `publishedAt`は並び順と日付表示に使います。未来の日付でも公開されるため、下書きは公開ブランチに含めないでください。
- 単独の段落にURLを置くと、YouTube、X、その他のリンクカードに展開します。

## ページが表示されるまで

| URL | 処理 |
| --- | --- |
| `/` | `libs/articles.ts`が記事を新しい順に並べ、`app/page.tsx`が一覧を生成します。 |
| `/pages/<slug>` | ビルド時に`app/pages/[slug]/page.tsx`が記事を読み、`libs/markdown.tsx`が本文を整形します。外部リンクの情報はネットワーク経由で取得します。 |
| `/blog/<slug>/img/...` | 手元では`public/blog`から`blog`へのリンクで画像を配信します。Vercelでは配信ファイルの収集時にリンク先が重複するため、ビルド前にリンクを記事フォルダのコピーに置き換えます。 |
| `/og/<slug>` | 共有用の画像をリクエスト時に生成します。サムネイルとアイコンは公開サイトから取得します。 |

旧記事URLの転送先は`next.config.js`、サイト名や共有先URLは`libs/const.ts`にあります。

## 公開前の確認

```sh
npm run eslint
npm run stylelint
npm run build
npm start
```

GitHubのデプロイ履歴では、Vercelが作業ブランチのPreviewとmainのProductionを作成しています。Previewでは記事本文と画像を確認し、公開後は[本番サイト](https://www.2riniar.com/)で共有用画像も確認します。2riniar.comへのアクセスはwww付きのURLに転送されます。
