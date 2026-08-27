// jest-dom's matchers (toBeInTheDocument, toHaveTextContent, ...), registered
// against vitest's expect. `globals: true` in vite.config.mjs is what makes
// the import shape below the same one jest used.
import "@testing-library/jest-dom";

// jsdom implements neither of these, and ScrollComponent builds an
// IntersectionObserver in componentDidMount — so without a stub every test
// that mounts <App /> dies before it asserts anything.
if (!global.IntersectionObserver) {
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
