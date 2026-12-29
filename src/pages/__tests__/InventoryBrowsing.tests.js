import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import Inventory from "../Inventory";
import { InventoryData } from "../../utils/InventoryData";
import { SORT_STORAGE_KEY } from "../../utils/inventoryBrowsing";

let currentSearch = "";
const LocationProbe = () => {
  currentSearch = useLocation().search;
  return null;
};

function renderInventory(initialEntry = "/inventory.html") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Inventory.WrappedComponent data={InventoryData} />
      <LocationProbe />
    </MemoryRouter>,
  );
}

const names = () =>
  screen.getAllByTestId("inventory-item-name").map((el) => el.textContent);

describe("Inventory browsing", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.localStorage.clear();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("debounces search and syncs the q param", () => {
    renderInventory();
    fireEvent.change(screen.getByTestId("inventory-search"), {
      target: { value: "onesie" },
    });
    expect(names()).toHaveLength(InventoryData.length);
    expect(currentSearch).toBe("");
    act(() => jest.advanceTimersByTime(300));
    expect(currentSearch).toBe("?q=onesie");
    expect(names()).toEqual(["Sauce Labs Onesie"]);
  });

  it("initialises state from the URL", () => {
    renderInventory("/inventory.html?q=shirt&minPrice=10&sort=hilo");
    expect(screen.getByTestId("inventory-search")).toHaveValue("shirt");
    expect(screen.getByTestId("inventory-min-price")).toHaveValue("10");
    expect(screen.getByTestId("product-sort-container")).toHaveValue("hilo");
    names().forEach((n) => expect(n.toLowerCase()).toContain("shirt"));
  });

  it("applies valid price ranges and syncs to the URL", () => {
    renderInventory();
    fireEvent.change(screen.getByTestId("inventory-min-price"), {
      target: { value: "15" },
    });
    fireEvent.change(screen.getByTestId("inventory-max-price"), {
      target: { value: "16" },
    });
    expect(currentSearch).toBe("?minPrice=15&maxPrice=16");
    expect(names().length).toBeGreaterThan(0);
    expect(names().length).toBeLessThan(InventoryData.length);
  });

  it("shows an error and does not apply an invalid range", () => {
    renderInventory();
    fireEvent.change(screen.getByTestId("inventory-min-price"), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByTestId("inventory-max-price"), {
      target: { value: "10" },
    });
    expect(screen.getByTestId("inventory-filter-error")).toBeInTheDocument();
    expect(currentSearch).toBe("?minPrice=20");
    // fix the range; both bounds must end up in the URL
    fireEvent.change(screen.getByTestId("inventory-max-price"), {
      target: { value: "50" },
    });
    expect(screen.queryByTestId("inventory-filter-error")).toBeNull();
    expect(currentSearch).toBe("?minPrice=20&maxPrice=50");
  });

  it("rejects non-numeric min price", () => {
    renderInventory();
    fireEvent.change(screen.getByTestId("inventory-min-price"), {
      target: { value: "abc" },
    });
    expect(screen.getByTestId("inventory-filter-error")).toHaveTextContent(
      /minimum/,
    );
    expect(currentSearch).toBe("");
  });

  it("ignores invalid URL values", () => {
    renderInventory("/inventory.html?minPrice=abc&sort=bogus");
    expect(names()).toHaveLength(InventoryData.length);
    expect(screen.getByTestId("product-sort-container")).toHaveValue("az");
  });

  it("shows an empty state when nothing matches", () => {
    renderInventory("/inventory.html?q=zzzz");
    expect(screen.getByTestId("inventory-empty")).toBeInTheDocument();
  });

  it("falls back to the persisted sort preference; URL wins over it", () => {
    window.localStorage.setItem(SORT_STORAGE_KEY, "lohi");
    const { unmount } = renderInventory();
    expect(screen.getByTestId("product-sort-container")).toHaveValue("lohi");
    unmount();
    renderInventory("/inventory.html?sort=za");
    expect(screen.getByTestId("product-sort-container")).toHaveValue("za");
  });

  it("clears search and price filters but keeps sort", () => {
    renderInventory("/inventory.html?q=shirt&minPrice=10&maxPrice=20&sort=za");
    const clear = screen.getByTestId("inventory-clear-all");
    expect(clear).toBeEnabled();
    fireEvent.click(clear);
    expect(currentSearch).toBe("?sort=za");
    expect(screen.getByTestId("inventory-search")).toHaveValue("");
    expect(names()).toHaveLength(InventoryData.length);
    expect(clear).toBeDisabled();
  });
});
