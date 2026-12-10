import Icon from './Icon.jsx'

// The three little boxes at the end of a title bar. Drawn on a pixel grid.
const glyphs = {
  min: <path d="M1 6h6v2H1z" />,
  max: <path d="M0 0h9v8H0zM1 2h7v5H1z" fillRule="evenodd" />,
  close: <path d="M0 0h2v1H0zM7 0h2v1H7zM1 1h2v1H1zM6 1h2v1H6zM2 2h5v1H2zM3 3h3v1H3zM2 4h5v1H2zM1 5h2v1H1zM6 5h2v1H6zM0 6h2v1H0zM7 6h2v1H7z" />,
}

function Glyph({ name }) {
  return (
    <svg viewBox="0 0 9 8" width="9" height="8" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      {glyphs[name]}
    </svg>
  )
}

// Decorative minimise and maximise boxes; close can be a real link.
export function WindowControls({ closeHref, closeLabel }) {
  return (
    <span className="flex shrink-0 items-center gap-0.5">
      <span className="ctl" aria-hidden="true">
        <Glyph name="min" />
      </span>
      <span className="ctl mr-0.5" aria-hidden="true">
        <Glyph name="max" />
      </span>
      {closeHref ? (
        <a href={closeHref} className="ctl" aria-label={closeLabel} title={closeLabel}>
          <Glyph name="close" />
        </a>
      ) : (
        <span className="ctl" aria-hidden="true">
          <Glyph name="close" />
        </span>
      )}
    </span>
  )
}

// A window: title bar on top, grey body below. "tone" paints the title bar in an envelope colour,
// "inactive" greys it out like a window in the background.
export default function Window({
  as: Tag = 'div',
  title,
  titleAs: Title = 'div',
  titleId,
  titleClassName = '',
  icon,
  tone,
  inactive = false,
  controls = false,
  closeHref,
  closeLabel,
  status,
  className = '',
  bodyClassName = '',
  children,
  ...rest
}) {
  return (
    <Tag className={`window flex flex-col ${className}`} {...rest}>
      <div className={`titlebar ${tone ? 'tone' : ''} ${inactive ? 'inactive' : ''}`} style={tone ? { '--k': `var(--${tone})` } : undefined}>
        {icon && <Icon name={icon} className="size-4 shrink-0" />}
        <Title id={titleId} className={`min-w-0 flex-1 truncate ${titleClassName}`}>
          {title}
        </Title>
        {controls && <WindowControls closeHref={closeHref} closeLabel={closeLabel} />}
      </div>
      <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
      {status && <div className="statusbar">{status}</div>}
    </Tag>
  )
}
