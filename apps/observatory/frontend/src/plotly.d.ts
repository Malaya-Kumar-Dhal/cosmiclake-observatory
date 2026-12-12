declare module 'plotly.js-basic-dist-min' {
  const plotly: { react: (el: HTMLElement, data: unknown[], layout: object, config: object) => Promise<unknown>;
    purge: (el: HTMLElement) => void; Plots: { resize: (el: HTMLElement) => void } };
  export default plotly;
}
