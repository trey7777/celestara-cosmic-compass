# Design: CELESTARA Intelligence

- `referenceAnswer(question, context)` in `src/lib/intelligence.ts` is a pure function returning labelled sections, sources and a timestamp.
- `resolveTopic` matches whole words against catalogue names and aliases (Sea Goat, North Star, M-numbers), falling back to the object selected in Live Sky.
- `getReferenceSky` validates the observer and delegates to `computeSky`; it returns an empty list when there is no valid location.
- `src/lib/sky-session.ts` carries the Live Sky location and pointed object in memory only; it is never stored or put in a URL.
- `src/routes/intelligence.tsx` renders the question list, the answer log, the companion card and the location controls.
- Future: a server function may add generated conversation using the same context; reference answers remain the factual base.
