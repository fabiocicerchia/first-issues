import React from "react";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import ls from "local-storage";

import App from "./App";

// The suite that shipped with this repo was CRA's scaffold: it asserted a
// "learn react" link the app has never had. It also failed to resolve
// ./styles.js, so it never ran at all on a case-sensitive filesystem.
//
// axios is stubbed at module level — mounting <App /> runs componentDidMount,
// which calls the GitHub API. The stubs return a promise that never settles,
// which is what "the request is in flight" looks like to the component.
vi.mock("axios", () => ({
  default: {
    get: vi.fn(() => new Promise(() => {})),
    post: vi.fn(() => new Promise(() => {})),
  },
}));

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  test("mounts and renders its heading", () => {
    const { getByText } = render(<App />);
    expect(getByText(/FirstIssues/)).toBeInTheDocument();
  });

  // The OAuth `state` is the login flow's only CSRF defence, so two properties
  // matter and both were broken before: it must be unguessable, and it must be
  // minted once per login attempt rather than on every render — an earlier
  // version regenerated it inside render(), so the value stored when the user
  // clicked was long gone by the time GitHub redirected back, and the callback
  // could never have matched it.
  test("mints no OAuth state until a login actually begins", () => {
    render(<App />);
    expect(ls.get("ghstate")).toBeFalsy();
  });

  // Driven through the button rather than the class: App's default export is
  // withStyles(App), so there is no prototype to poke at — and the thing worth
  // pinning is that what gets stored is what gets sent, which is a property of
  // the click, not of the helper.
  const clickLogin = (container) => {
    const buttons = container.querySelectorAll("button");
    buttons[buttons.length - 1].click();
  };

  test("clicking login sends GitHub exactly the state it stored", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => {});
    const { container } = render(<App />);

    clickLogin(container);

    const sent = new URL(open.mock.calls[0][0]);
    expect(sent.origin + sent.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(sent.searchParams.get("state")).toBe(ls.get("ghstate"));
    open.mockRestore();
  });

  test("the state is 32 CSPRNG bytes, and a fresh one per attempt", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => {});
    const { container } = render(<App />);

    clickLogin(container);
    const first = ls.get("ghstate");
    clickLogin(container);
    const second = ls.get("ghstate");

    expect(first).toMatch(/^[0-9a-f]{64}$/);
    expect(second).toMatch(/^[0-9a-f]{64}$/);
    expect(first).not.toBe(second);
    open.mockRestore();
  });
});
