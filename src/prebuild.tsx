import { renderToStaticMarkup } from 'react-dom/server'
import App from './App'

/** The first screen as HTML. Used only by the build (see vite.config.ts), never sent to visitors. */
export const shelfHtml = () => renderToStaticMarkup(<App/>)
