import { describe, it, expect } from "vitest";

describe("Test environment", () => {
    it("should execute tests correctly", () => {
        expect(1 + 1).toBe(2);
    });

    it("should provide DOM environment", () => {
        expect(document).toBeDefined();
    });

    it("should support DOM assertions", () => {
        const element = document.createElement("div");
        element.textContent = "Blood Pressure Monitor";

        expect(element).toHaveTextContent("Blood Pressure Monitor");
    });
});