import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fixHanging } from "./typography.ts";

describe("fixHanging", () => {
  it("binds short prepositions with NBSP", () => {
    assert.equal(fixHanging("Работаю в индустрии с 2021 года"), "Работаю в\u00A0индустрии с\u00A02021 года");
    assert.equal(fixHanging("проекты и маленькие задачи"), "проекты и\u00A0маленькие задачи");
    assert.equal(fixHanging("но всегда рада"), "но\u00A0всегда рада");
  });

  it("binds consecutive hanging words", () => {
    assert.equal(
      fixHanging("не только показывает, но и рассказывает"),
      "не\u00A0только показывает, но\u00A0и\u00A0рассказывает",
    );
  });

  it("covers common particles used in portfolio titles", () => {
    assert.equal(
      fixHanging("Biodexa: больше, чем зубная паста"),
      "Biodexa: больше, чем\u00A0зубная паста",
    );
    assert.equal(fixHanging("Я коммуникационный дизайнер"), "Я\u00A0коммуникационный дизайнер");
    assert.equal(fixHanging("А вы?"), "А\u00A0вы?");
  });

  it("keeps intentional newlines in pre-line leads", () => {
    const lead = "айдентики\nдля разных индустрий";
    assert.equal(fixHanging(lead), "айдентики\nдля\u00A0разных индустрий");

    const jump = "Jump: инфо\nи фотосет";
    assert.equal(fixHanging(jump), "Jump: инфо\nи\u00A0фотосет");
  });

  it("does not glue across a newline after the hanging word", () => {
    assert.equal(fixHanging("работая в\nофисах"), "работая в\nофисах");
  });

  it("ignores matches inside longer words", () => {
    assert.equal(fixHanging("Санкт-Петербург"), "Санкт-Петербург");
    assert.equal(fixHanging("Кто я?"), "Кто я?");
  });
});
