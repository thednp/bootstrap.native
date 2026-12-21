import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import getMarkup from "./fixtures/getMarkup.ts";
import { Alert } from "../src/index.ts";
import { initCallback, removeDataAPI } from "../src/util/init.ts";

import "./assets/bootstrap.min.css";

describe("Init Tests", () => {
  const wrapper = document.createElement("div");
  document.body.append(wrapper);

  beforeEach(() => {
    wrapper.innerHTML = "";
  });

  it("Init and dispose container", async () => {
    const container = getMarkup("alert");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-test="alert"]'), {
      timeout: 200,
    });
    initCallback(container);

    const element = container.querySelector<HTMLElement>('[data-test="alert"]')!;
    const instance = Alert.getInstance(element);
    expect(instance?.element).to.equal(element);

    removeDataAPI(container);
    const instance2 = Alert.getInstance(element);
    expect(typeof instance2?.element).to.eq("undefined");
  });

  it("Init and dispose global", async () => {
    const container = getMarkup("alert");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-test="alert"]'), {
      timeout: 200,
    });
    initCallback();

    const element = container.querySelector<HTMLElement>('[data-test="alert"]')!;
    const instance = Alert.getInstance(element);
    expect(instance?.element).to.equal(element);

    removeDataAPI();
    const instance2 = Alert.getInstance(element);
    expect(typeof instance2?.element).to.eq("undefined");
  });
});
