/**
 * CSS `text-transform: uppercase`, `lang="tr"` sayfada "i"yi "İ" yapar: "JavaScript" → "JAVASCRİPT".
 * Teknik adlar büyük harfle çizildikleri yerde İngilizce işaretlenir; Badge büyük harf uygulamaz.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge, CodeBlock } from "../src";

describe("Türkçe sayfada teknik adlar", () => {
  it("CodeBlock dil rozeti İngilizce büyük harf kurallarıyla çizilir", () => {
    render(
      <div lang="tr">
        <CodeBlock code="let i" language="JavaScript" title="dosya.js" />
      </div>,
    );
    expect(screen.getByText("JavaScript").closest("[lang]")).toHaveAttribute("lang", "en");
    // Başlık sayfanın dilinde kalır.
    expect(screen.getByText("dosya.js").closest("[lang]")).toHaveAttribute("lang", "tr");
  });

  it("Badge metni olduğu gibi gösterir", () => {
    render(<Badge>JavaScript</Badge>);
    expect(screen.getByText("JavaScript").className).not.toMatch(/\b(uppercase|capitalize)\b/);
  });
});
