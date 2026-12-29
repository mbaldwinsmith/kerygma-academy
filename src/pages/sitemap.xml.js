import { paths } from "../data.js";
export const GET = ({ site }) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths
        .map((p) => "<url><loc>" + new URL(p, site) + "</loc></url>")
        .join("") +
      "</urlset>",
  );
