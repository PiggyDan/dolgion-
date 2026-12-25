/** An extruded headline. The depth is drawn by empty layers whose text comes from CSS, so the words
 *  are in the page once for search engines, screen readers and copy/paste. */
export default function Title3D({ children }: { children: string }) {
  return (
    <span className="t3d">
      <span className="t3d-in">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} data-text={children} style={{ transform: `translateZ(${-(9 - i) * 5}px)` }} aria-hidden="true" />
        ))}
        <span className="t3d-face">{children}</span>
      </span>
    </span>
  );
}
