import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sourceRoot = new URL("../private-source/", import.meta.url);
const read = (path) => readFile(new URL(path, sourceRoot), "utf8");

const [resolver, store, contract, sheet] = await Promise.all([
  read("src/lib/ordem/academic-power.mjs"),
  read("src/lib/ordem/store.ts"),
  read("src/lib/ordem/store-contract.ts"),
  read("src/components/sigilo/sheet.tsx"),
]);

assert.match(resolver, /originId !== "academico" \|\| attribute !== "int"/);
assert.match(resolver, /availablePe < 2/);
assert.match(resolver, /cost: 2, bonus: 5/);

const rollSkill = store.slice(store.indexOf("rollSkill: (agentId"), store.indexOf("\n      rollWeapon:", store.indexOf("rollSkill: (agentId")));
assert.notEqual(rollSkill.length, 0, "rollSkill implementation must exist");
assert.match(rollSkill, /resolveAcademicPower\(/);
assert.match(rollSkill, /academic\.cost/);
assert.match(rollSkill, /academic\.bonus/);
assert.match(rollSkill, /spendPe\(a, peCost\)/);
assert.match(rollSkill, /Saber é Poder, 2 PE/);
assert.match(contract, /academicPower\?: boolean/);
assert.match(sheet, /Saber é Poder · \+5 \(2 PE\)/);
assert.match(sheet, /academicPower: true/);

console.log("Acadêmico store/UI integration contract: 12 assertions passed.");
