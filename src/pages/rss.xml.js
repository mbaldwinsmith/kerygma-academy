import { posts } from "../data.js";
export const GET = ({ site }) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Kerygma Academy Journal</title><link>' +
      site +
      "journal/</link><description>Notes from the studio in Cambridge</description>" +
      posts
        .map(
          (p) =>
            "<item><title><![CDATA[" +
            p.title +
            "]]></title><link>" +
            new URL(p.path, site) +
            "</link><guid>" +
            new URL(p.path, site) +
            "</guid><description><![CDATA[" +
            p.body.join(" ") +
            "]]></description></item>",
        )
        .join("") +
      "</channel></rss>",
  );
