export function selection(query, items) {
  const q = new URLSearchParams(query);
  const purpose = q.get("purpose");
  const collection = q.get("collection");
  const tag = items.some((x) => x.tags.split(" ").includes(purpose))
    ? purpose
    : "All";
  const group = items.some((x) => String(x.cat) === collection)
    ? collection
    : "";
  const list = items.filter(
    (x) =>
      (!group || String(x.cat) === group) &&
      (tag === "All" || x.tags.split(" ").includes(tag)),
  );
  const params = new URLSearchParams();
  if (tag !== "All") params.set("purpose", tag);
  if (group) params.set("collection", group);
  return { list, tag, group, suffix: params.size ? "?" + params : "" };
}
