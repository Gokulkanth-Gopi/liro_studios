import { Fragment, forwardRef } from 'react'
import { CHAPTERS } from '../config'
import { dom } from '../store'

function Words({ text }) {
  return text.split(' ').map((w, i) => (
    <Fragment key={i}>
      <span className="w">
        <span>{w}</span>
      </span>{' '}
    </Fragment>
  ))
}

export const Overlay = forwardRef(function Overlay(_props, ref) {
  return (
    <div className="overlay" ref={ref}>
      <div className="flash" ref={(el) => (dom.flash = el)} />

      {CHAPTERS.map((c, i) =>
        c.hideText ? (
          <section key={c.index} className={`chapter chapter--${i + 1}`} data-chapter={i} aria-hidden="true" />
        ) : (
        <section key={c.index} className={`chapter chapter--${i + 1}`} data-chapter={i} aria-label={c.label}>
          <p className="eyebrow reveal">
            <span className="eyebrow__num">{c.index}</span>
            <span className="eyebrow__line" />
            {c.label}
          </p>
          <h2 className="title">
            <Words text={c.title} />
          </h2>
          {c.copy && <p className="copy reveal">{c.copy}</p>}
        </section>
        )
      )}

      <div className="scroll-hint">
        <span>Scroll to explore</span>
        <span className="scroll-hint__line" />
      </div>
    </div>
  )
})
