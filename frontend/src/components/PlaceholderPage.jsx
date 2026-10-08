// Stand-in for a page a teammate is still building. The route already works, so the owner
// only has to replace the contents of their page file.
export default function PlaceholderPage({ title, owner }) {
  return (
    <div className="page">
      <h1>{title}</h1>
      <div className="placeholder">
        <p>This page is still being built{owner ? ` by ${owner}` : ''}.</p>
      </div>
    </div>
  );
}
