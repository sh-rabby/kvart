/**
 * Global film grain and subtle radial vignette atmosphere layers.
 */
export default function AtmosphereOverlay() {
  return (
    <>
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
