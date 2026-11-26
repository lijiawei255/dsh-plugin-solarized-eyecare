/**
 * Host half of the Solarized eye-care bundle.
 *
 * The whole feature is client-side: `client.js` registers a theme token override
 * layer through the Client `theme` service. Desktop and Web render the same
 * client, so the palette applies to either. The Host plugin exists so the Loader
 * row (and therefore the Plugin Manager entry) can be enabled and disabled, and
 * it deliberately does nothing else.
 */
export function apply() {}
