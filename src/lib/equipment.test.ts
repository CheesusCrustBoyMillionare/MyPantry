import { describe, expect, it } from "vitest";
import { DISHES } from "./dishes";
import { EQUIPMENT, EQUIPMENT_NEEDED, canCook, cookableDishes, describeMissing, missingEquipment, searchEquipment } from "./equipment";

const dish = (id: string) => DISHES.find((d) => d.id === id)!;

describe("equipment", () => {
  it("says what every dish needs, using only known equipment", () => {
    expect(Object.keys(EQUIPMENT_NEEDED).sort()).toEqual(DISHES.map((d) => d.id).sort());
    const known = EQUIPMENT.map((e) => e.id);
    for (const groups of Object.values(EQUIPMENT_NEEDED)) for (const id of groups.flat()) expect(known).toContain(id);
    expect(new Set(EQUIPMENT.map((e) => e.id)).size).toBe(EQUIPMENT.length);
  });

  it("finds equipment by name or another name", () => {
    const ids = (q: string) => searchEquipment(q).map((e) => e.id);
    expect(ids("")).toHaveLength(EQUIPMENT.length);
    expect(ids("AIR")).toEqual(["air-fryer"]);
    expect(ids("stove")).toEqual(["hob"]);
    expect(ids("instant pot")).toEqual(["pressure-cooker"]);
    expect(ids("dutch-oven")).toEqual(["casserole"]);
    expect(ids("spaceship")).toEqual([]);
  });

  it("assumes everything until the kitchen is described", () => {
    expect(cookableDishes(null)).toHaveLength(DISHES.length);
  });

  it("accepts any one item from each group", () => {
    expect(canCook(dish("jacket-potato"), ["microwave"])).toBe(true);
    expect(canCook(dish("avocado-toast"), ["grill"])).toBe(true);
    expect(canCook(dish("scrambled-eggs"), ["hob"])).toBe(false);
    expect(canCook(dish("greek-salad"), [])).toBe(true);
  });

  it("lists and describes what is missing", () => {
    expect(missingEquipment(dish("tomato-soup"), ["hob"])).toEqual([["blender"]]);
    expect(describeMissing(missingEquipment(dish("tray-bake"), ["hob"]))).toBe("an oven");
    expect(describeMissing(missingEquipment(dish("blt"), []))).toBe("a hob or stove and a toaster or grill");
  });

  it("filters to what a hob-only kitchen can cook", () => {
    const ids = cookableDishes(["hob"]).map((d) => d.id);
    expect(ids).toContain("carbonara");
    expect(ids).not.toContain("tray-bake");
    expect(ids).not.toContain("tomato-soup");
  });
});
