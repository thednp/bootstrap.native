import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import getMarkup from "./fixtures/getMarkup.ts";
import ScrollSpy from "../src/components/scrollspy.ts";

import "./assets/bootstrap.min.css";

describe("ScrollSpy Class Tests", async () => {
  await page.viewport(800, 600);
  const wrapper = document.createElement("div");
  document.body.append(wrapper);

  beforeEach(async () => {
    wrapper.innerHTML = "";
    await page.viewport(800, 600);
  });

  it("Init without any parameters - throws error", () => {
    // @ts-expect-error - test
    const args = [];
    try {
      // @ts-expect-error - test
      new ScrollSpy(...args);
    } catch (error) {
      expect(error).to.be.instanceOf(Error);
      expect(error).to.have.property(
        "message",
        `ScrollSpy Error: your target is not an instance of HTMLElement.`,
      );
    }
  });

  it("Init each target element", async () => {
    const container = getMarkup("scrollspy");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-spy="scroll"]'), 200);
    await new Promise((res) => setTimeout(res, 250));

    const element = container.querySelector<HTMLElement>('[data-bs-spy="scroll"]')!;
    const instance = ScrollSpy.init(element);

    expect(ScrollSpy.getInstance(element)).to.be.instanceOf(ScrollSpy);
    expect(instance.element).to.equal(element);
    expect(instance._observables).to.be.instanceOf(Map).and.have.property("size").above(0);
    // expect(instance.items).to.be.instanceOf(Array).and.have.length.above(0);
    // expect(instance.items[0].className).to.contain("active");
    await vi.waitFor(() => {
      expect(Array.from(instance._observables)[0][1].className).to.contain("active");
    }, 350);
    expect(instance.name).to.eq("ScrollSpy");
    expect(instance.options).to.not.be.empty;
    expect(instance.defaults).to.not.be.undefined;
    expect(instance.version).to.be.string;
    instance.dispose();
  });

  it("Picks up dynamically added nav links on refresh", async () => {
    const container = getMarkup("scrollspy");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-spy="scroll"]'), 200);
    await new Promise((res) => setTimeout(res, 250));

    const element = container.querySelector<HTMLElement>('[data-bs-spy="scroll"]')!;
    const instance = ScrollSpy.init(element);
    const target = instance.target;
    const initialSize = instance._observables.size;
    expect(initialSize).to.be.above(0);

    // add a link to an existing section, then refresh: the observer set
    // must be rebuilt and re-observed
    const firstSection = Array.from(instance._observables.keys())[0];
    const link = document.createElement("a");
    link.className = "nav-link";
    link.setAttribute("href", `#${firstSection.id}`);
    target.append(link);

    instance.refresh();
    // map is keyed by section element: size is unchanged, but the section
    // must now point at the dynamically added link (proves the rebuild ran)
    expect(instance._observables.size).to.equal(initialSize);
    expect(instance._observables.get(firstSection)).to.equal(link);
    instance.dispose();
  });

  it("Init without a target", async () => {
    const doc = wrapper.ownerDocument!;
    const target = doc.createElement("div");
    target.setAttribute("data-bs-target", "#nonExistingTarget");
    wrapper.append(target);
    const element = await vi.waitFor(
      () => wrapper.querySelector<HTMLElement>('[data-bs-target="#nonExistingTarget"]')!,
      50,
    );
    if (!element) return;

    const instance = ScrollSpy.init(element);
    console.log(instance.target);
    await vi.waitFor(() => {
      expect(instance.target).to.be.undefined;
      expect(ScrollSpy.getInstance(element)).to.eq(instance);
    }, 150);
  });

  it("Init with an invalid target selector does not throw", async () => {
    const doc = wrapper.ownerDocument!;
    const target = doc.createElement("div");
    wrapper.append(target);

    const instance = new ScrollSpy(target, { target: "#[" });
    expect(instance.target).to.be.undefined;
    expect(ScrollSpy.getInstance(target)).to.eq(instance);
  });

  it("Can activate targets", async () => {
    await page.viewport(780, 800);
    const container = getMarkup("scrollspy");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-spy="scroll"]'), 200);

    const element = container.querySelector<HTMLElement>('[data-bs-spy="scroll"]')!;

    await new Promise((res) => setTimeout(res, 250));
    const instance = ScrollSpy.init(element);

    await new Promise((res) => setTimeout(res, 251));
    instance.scrollTarget.scrollTo({ top: 2500, behavior: "smooth" });
    await new Promise((res) => setTimeout(res, 251));
    await vi.waitFor(() => {
      expect(Array.from(instance._observables)[4][1].className).to.contain("active");
    }, 351);
    await page.viewport(800, 600);
  });

  it("Can handle click", async () => {
    const container = getMarkup("scrollspy");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-spy="scroll"]'), 200);
    await new Promise((res) => setTimeout(res, 250));

    const element = container.querySelector<HTMLElement>('[data-bs-spy="scroll"]')!;
    const instance = ScrollSpy.init(element);

    await new Promise((res) => setTimeout(res, 150));
    Array.from(instance._observables)[1][1].click();
    await new Promise((res) => setTimeout(res, 250));
    await vi.waitFor(() => {
      expect(Array.from(instance._observables)[1][1].className).to.contain("active");
    }, 550);
  });

  it("Can dispose", async () => {
    const container = getMarkup("scrollspy");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-spy="scroll"]'), 200);

    const element = container.querySelector<HTMLElement>('[data-bs-spy="scroll"]')!;
    const instance = ScrollSpy.init(element);

    instance.dispose();
    await new Promise((res) => setTimeout(res, 150));
    await vi.waitFor(() => {
      expect(instance.element).to.be.undefined;
      expect(instance.scrollTarget).to.be.undefined;
      expect(instance._observables).to.be.undefined;
    }, 250);
  });

  it("Can work with full page contents", async () => {
    await page.viewport(780, 600);
    const containerSource = getMarkup("scrollspy");
    const content = containerSource.querySelector(".col-md-8 .row")!.cloneNode(true) as Node;
    const container = document.createElement("div");
    container.append(content);
    // const win = wrapper.ownerDocument.defaultView!;
    Object.assign(container.style, { padding: "5rem 0" });
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector("#disposableSpy"), 200);
    const disposableSpy = container.querySelector<HTMLElement>("#disposableSpy")!;
    const [nav] = container.getElementsByTagName("nav");
    Object.assign(disposableSpy.style, { height: "" });
    Object.assign(nav.style, { top: "0px" });
    nav.classList.add("position-sticky");
    await vi.waitFor(
      () => container.querySelector<HTMLDivElement>(ScrollSpy.selector) !== null,
      250,
    );
    const element = container.querySelector<HTMLDivElement>(ScrollSpy.selector)!;

    const instance = ScrollSpy.init(element);
    await new Promise((res) => setTimeout(res, 150));

    // instance.scrollTarget.scrollTo({ top: 500, left: 0, behavior: 'instant' });
    // instance.scrollTarget.scrollTo({ top: 1500, left: 0, behavior: 'instant' });
    instance.scrollTarget.scrollTo({ top: 5000, behavior: "smooth" });
    await new Promise((res) => setTimeout(res, 251));

    await vi.waitFor(() => {
      expect(Array.from(instance._observables)[4][1].className).to.contain("active");
    }, 351);

    instance.scrollTarget.scrollTo({ top: 0, behavior: "smooth" });
    await new Promise((res) => setTimeout(res, 250));
    await vi.waitFor(() => {
      expect(Array.from(instance._observables)[4][1].className).to.not.contain("active");
      expect(Array.from(instance._observables)[0][1].className).to.not.contain("active");
    }, 351);

    await page.viewport(400, 600);
    // win.dispatchEvent(new Event('resize'));
    await new Promise((res) => setTimeout(res, 250));
    instance.scrollTarget.scrollTo({ top: 2500, behavior: "smooth" });
    await new Promise((res) => setTimeout(res, 250));
    await vi.waitFor(() => {
      expect(Array.from(instance._observables)[0][1].className).to.not.contain("active");
      expect(Array.from(instance._observables)[4][1].className).to.contain("active");
      instance.dispose();
    }, 551);

    await page.viewport(414, 896);
  });
});
