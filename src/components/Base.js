import { store } from "driver";
import { SITE_URL } from "../../CONFIG.js";
import { attributes, html } from "../../lib/html.js";
import commonCss from "../css/common.css.js";
import { FULL_SITE_URL } from "../urls.js";

/**
 * @typedef {import("../../lib/html_types").HTML} HTML
 *
 * @typedef {object} Props
 * @property {string} title
 * @property {string} pathname
 * @property {string} [overrideTitle]
 * @property {string} [description]
 *
 * @typedef {object} Slots
 * @property {HTML=} [extraHead]
 * @property {HTML=} [header]
 * @property {HTML=} [footer]
 *
 * @callback Render
 * @param {HTML} mainSlot
 * @param {Slots=} [extraSlots]
 * @returns {Promise<import("driver").StoreObject>}
 */

/**
 * @param {Props} props
 * @returns {Render}
 */
export const Base =
  ({ title, pathname, overrideTitle, description }) =>
  async (slot, extraSlots) => {
    const { extraHead, header, footer } = extraSlots ?? {};
    const canonicalUrl = `${FULL_SITE_URL}${pathname}`;

    const fullTitle = overrideTitle ?? `wolfgirl.dev - ${title}`;

    const out = html`
      <!doctype html>
      <html lang="en-US">
        <head>
          <meta charset="utf-8" />
          <meta http-equiv="x-ua-compatible" content="ie=edge" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />

          <title>${fullTitle}</title>
          ${
            description &&
            html`<meta
              ${attributes({ name: "description", content: description })}
            />`
          }

          <meta property="og:title" content="${title ?? "PolyWolf"}" />
          <meta property="og:site_name" content="wolfgirl.dev" />
          ${
            description &&
            html`<meta
              ${attributes({ property: "og:description", content: description })}
            />`
          }
          <meta property="og:url" content="${canonicalUrl}" />
          ${
            extraHead?.asString().includes("og:image")
              ? ""
              : html`
                  <meta
                    property="og:image"
                    content="${`${SITE_URL}/apple-touch-icon.png`}"
                  />
                  <meta name="twitter:card" content="summary_large_image" />
                `
          }

          <link rel="canonical" href="${canonicalUrl}" />

          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/apple-touch-icon.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/favicon-32x32.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/favicon-16x16.png"
          />
          <link rel="manifest" href="/site.webmanifest" />
          <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#5bbad5" />
          <meta name="msapplication-TileColor" content="#da532c" />
          <meta name="theme-color" content="#ffffff" />

          <meta
            name="fediverse:creator"
            content="@PolyWolf@treehouse.systems"
          />

          ${extraHead}
          <style>
            ${commonCss}
            ${extraHead?.style}
            ${slot.style}
            ${header?.style}
            ${footer?.style}
          </style>
        </head>
        <body>
          ${
            header ||
            html`<header>
              <h1><a href="/">${title || "idk"}</a></h1>
            </header>`
          }
          <main>${slot}</main>
          ${footer}
        </body>
      </html>
    `;

    return store(out.toString());
  };
