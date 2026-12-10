import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import getMarkup from "./fixtures/getMarkup.ts";
import Tab from "../src/components/tab.ts";
import Dropdown from "../src/components/dropdown.ts";

import "./assets/bootstrap.min.css";

describe("Tab Class Tests", () => {
  const wrapper = document.createElement("div");
  document.body.append(wrapper);

  beforeEach(() => {
    wrapper.innerHTML = "";
  });

  it("Init without any parameters - throws error", () => {
    // @ts-expect-error - test
    const args = [];
    try {
      // @ts-expect-error - test
      new Tab(...args);
    } catch (error) {
      expect(error).to.be.instanceOf(Error);
      expect(error).to.have.property(
        "message",
        `Tab Error: your target is not an instance of HTMLElement.`,
      );
    }
  });

  it("Init without a tab content won't work", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const element = container.querySelectorAll<HTMLAnchorElement>('[data-bs-toggle="tab"]')[4]!;
    const newTab = element.cloneNode(true) as HTMLAnchorElement;
    newTab.id = "newTab";
    newTab.href = "#newTabContent";
    element.after(newTab);
    const instance = new Tab(newTab);
    expect(instance.content).to.be.undefined;
  });

  it("Init with href='#' or invalid target does not throw", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const doc = wrapper.ownerDocument!;

    // placeholder anchor: '#' is not a valid selector
    const placeholder = doc.createElement("a");
    placeholder.setAttribute("data-bs-toggle", "tab");
    placeholder.setAttribute("href", "#");
    container.append(placeholder);
    expect(() => new Tab(placeholder)).to.not.throw();

    // invalid selector in data-bs-target
    const invalid = doc.createElement("a");
    invalid.setAttribute("data-bs-toggle", "tab");
    invalid.setAttribute("data-bs-target", "[");
    container.append(invalid);
    expect(() => new Tab(invalid)).to.not.throw();
  });

  it("Responds to clicks when constructed manually without data-bs-toggle", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const doc = wrapper.ownerDocument!;
    const element = container.querySelectorAll<HTMLAnchorElement>('[data-bs-toggle="tab"]')[1]!;
    element.removeAttribute("data-bs-toggle");

    const instance = new Tab(element);
    element.click();

    await vi.waitFor(() => {
      expect(instance.element.className).to.contain("active");
      expect(doc.querySelector(".tab-pane.active")).to.not.be.null;
    }, 351);
  });

  it("Can initialize all instances in the page", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const elements = [...container.querySelectorAll<HTMLElement>('[data-bs-toggle="tab"]')];

    elements.forEach((element, _i) => {
      const instance = Tab.init(element);
      expect(instance.element, "element").to.equal(element);
      expect(instance.nav, "nav").to.exist;
      expect(instance.content, "content").to.exist;
      expect(instance.tabContent, "tabContent").to.exist;
      expect(instance.options, "options").to.be.empty;
      expect(instance.defaults, "defaults").to.be.empty;

      expect(instance.name, "name").to.eq("Tab");
      expect(instance.version, "version").to.be.string;
    });
  });

  it("Can do click()", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const dropdowns = [...container.querySelectorAll<HTMLElement>('[data-bs-toggle="dropdown"]')];
    const elements = [...container.querySelectorAll<HTMLButtonElement>('[data-bs-toggle="tab"]')];

    const dropdownInstances: Dropdown[] = [];
    const tabInstances: Tab[] = [];

    dropdowns.forEach((dropdown) => dropdownInstances.push(Dropdown.init(dropdown)));
    elements.forEach((element) => tabInstances.push(Tab.init(element)));

    dropdownInstances[0].element.click();
    await vi.waitFor(() => {
      expect(dropdownInstances[0].menu.className).to.contain("show");
    }, 150);
    tabInstances[1].element.click();
    await vi.waitFor(() => {
      expect(tabInstances[0].content?.className).to.not.contain("show");
      expect(tabInstances[1].content?.className).to.contain("show");
    }, 151);

    await new Promise((res) => setTimeout(res, 101));
    dropdownInstances[0].element.click();
    await vi.waitFor(() => {
      expect(dropdownInstances[0].menu.className).to.contain("show");
    }, 150);

    await new Promise((res) => setTimeout(res, 171));
    tabInstances[2].element.click();
    await vi.waitFor(() => {
      expect(tabInstances[1].content?.className).to.not.contain("show");
      expect(tabInstances[2].content?.className).to.contain("show");
    }, 171);

    await new Promise((res) => setTimeout(res, 101));
    tabInstances[4].element.click();
    await vi.waitFor(() => {
      expect(tabInstances[4].content?.className).to.contain("show");
    }, 151);

    tabInstances[3].element.click();
    await vi.waitFor(() => {
      expect(tabInstances[4].content?.className).to.not.contain("show");
      expect(tabInstances[3].content?.className).to.contain("show");
    }, 171);
  });

  it("Can do original events", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const elements = [...container.querySelectorAll('[data-bs-toggle="tab"]')] as HTMLElement[];
    const tabInstances: Tab[] = [];
    elements.forEach((element) => tabInstances.push(Tab.init(element)));

    // attach Tab event listeners
    elements[0].addEventListener("show.bs.tab", (e) => {
      e.preventDefault();
    });
    elements[3].addEventListener("hide.bs.tab", (e) => {
      e.preventDefault();
    });

    tabInstances[1].show();
    await vi.waitFor(() => {
      expect(tabInstances[0].content?.className).to.not.contain("show");
      expect(tabInstances[1].content?.className).to.contain("show");
    }, 151);

    tabInstances[0].show();
    await vi.waitFor(() => {
      expect(tabInstances[0].content?.className).to.not.contain("show");
      expect(tabInstances[1].content?.className).to.contain("show");
    }, 151);

    await new Promise((res) => setTimeout(res, 101));
    tabInstances[4].show();
    await vi.waitFor(() => {
      expect(tabInstances[4].content?.className).to.not.contain("show");
      expect(tabInstances[3].content?.className).to.contain("show");
    }, 151);
  });

  it("Can dispose()", async () => {
    const container = getMarkup("tab");
    wrapper.append(container);
    await vi.waitFor(() => container.querySelector('[data-bs-toggle="tab"]'), 200);

    const element = container.querySelector('[data-bs-toggle="tab"]') as HTMLElement;

    const instance = new Tab(element);
    instance.dispose();
    expect(instance.element, "element").to.be.undefined;
    expect(instance.content, "content").to.be.undefined;
    expect(instance.nav, "nav").to.be.undefined;
  });
});
