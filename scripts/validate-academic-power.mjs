import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sourceRoot = new URL("../private-source/", import.meta.url);
const read = (path) => readFile(new URL(path, sourceRoot), "utf8");

const [resolver, store, contract, sheet, e2e, coverage, coverageTest, progressTest, interlude, types, persisted, storeTests, persistenceTests] = await Promise.all([
  read("src/lib/ordem/academic-power.mjs"),
  read("src/lib/ordem/store.ts"),
  read("src/lib/ordem/store-contract.ts"),
  read("src/components/sigilo/sheet.tsx"),
  read("scripts/demo-e2e.mjs"),
  read("src/lib/ordem/book-coverage.mjs"),
  read("scripts/book-coverage.test.mjs"),
  read("scripts/book-integration-progress.test.mjs"),
  read("src/lib/ordem/store-interlude.ts"),
  read("src/lib/ordem/types.ts"),
  read("src/lib/ordem/persisted-state.mjs"),
  read("scripts/ordem-store-interlude.test.ts"),
  read("scripts/ordem-persisted-state.test.mjs"),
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
assert.match(e2e, /Acadêmico Saber é Poder spends 2 PE and adds \+5 to an Intellect roll/);
assert.match(e2e, /Rolar Atualidades com Saber é Poder/);
assert.match(e2e, /getByRole\("button", \{ name: "Fechar painel de dados", exact: true \}\)/, "E2E must close the dice panel before returning to Ficha");
assert.match(e2e, /getByRole\("tab", \{ name: \/Ficha\/ \}\)\.click\(\)/, "E2E must explicitly open the Ficha tab before reading PE");
assert.match(e2e, /freeSkills\.filter\(\{ hasText: "Atualidades" \}\)\.first\(\)/, "E2E must explicitly train Atualidades for the Acadêmico test");
assert.match(e2e, /getByRole\("tab", \{ name: \/Ficha\/ \}\)\.click\(\)[\s\S]*peAfter/, "E2E must return to Ficha before reading PE after the roll");
assert.match(e2e, /peAfter, peBefore - 2/);
assert.match(e2e, /21-academico-saber-e-poder\.png/);
const academicGate = e2e.slice(
  e2e.indexOf('await gate("Acadêmico Saber é Poder spends 2 PE and adds +5 to an Intellect roll"'),
  e2e.indexOf('await gate("manual dice roll produces a visible result"'),
);
assert.notEqual(academicGate.length, 0, "Acadêmico E2E gate must exist");
const visibleBonusAssertion = academicGate.indexOf('assert.match(await result.innerText(), /Saber é Poder/');
const evidenceCapture = academicGate.indexOf('captureSurface("21-academico-saber-e-poder.png"');
assert.ok(visibleBonusAssertion >= 0, "Acadêmico E2E must assert the visible Saber é Poder bonus");
assert.ok(evidenceCapture > visibleBonusAssertion, "the Acadêmico evidence screenshot must be captured after the visible bonus roll");

const academicUnit = coverage.split("\n").find(line => line.includes('id: "book-v13:ch1:origin-power-academico"'));
assert.ok(academicUnit, "Acadêmico inventory unit must exist");
assert.ok(academicUnit.includes('status: "VALIDADO"'), "Acadêmico must be marked VALIDADO only after successful E2E evidence");
const criminalUnit = coverage.split("\\n").find(line => line.includes('id: "book-v13:ch1:origin-power-criminoso"'));
assert.ok(criminalUnit?.includes('status: "VALIDADO"'), "Criminoso must be VALIDADO after successful store, persistence and E2E evidence");
assert.ok(criminalUnit?.includes("ordem-store-interlude.test.ts") && criminalUnit.includes("ordem-persist-integration.test.mjs") && criminalUnit.includes("52575773927"), "Criminoso must retain implementation, test and CI evidence references");
assert.ok(coverage.includes("actions/runs/52565921955"), "coverage must retain the successful E2E run as evidence");
assert.ok(coverageTest.includes("assert.equal(summary.validatedUnits, 43)"));
assert.ok(coverageTest.includes("assert.equal(summary.validatedPercent, 42.57)"), "coverage test must use the expanded 101-unit inventory percentage");
assert.ok(coverageTest.includes("Inventário expandiu para 101 unidades atômicas"), "coverage warning must expose the expanded atomic inventory");
assert.ok(progressTest.includes("BOOK_INTEGRATION_PROGRESS.atomicUnitsTotal, 101"), "progress test must enforce the full 101-unit denominator");
assert.ok(progressTest.includes("BOOK_INTEGRATION_PROGRESS.currentPercent, 42.57"), "progress test must enforce the canonical 42.57% snapshot");
assert.ok(coverageTest.includes(`originPowers.filter(unit => unit.status === "EM_ANDAMENTO").length, 8`));
assert.ok(coverageTest.includes(`originPowers.filter(unit => unit.status === "IMPLEMENTADO").length, 0`));
assert.ok(coverageTest.includes(`originPowers.filter(unit => unit.status === "VALIDADO").length, 18`));
assert.ok(coverageTest.includes("originPowers.every(unit => unit.implementationRefs.length > 0)"));
assert.ok(coverageTest.includes("originPowers.every(unit => unit.testRefs.length > 0)"));
const mercenaryUnit = coverage.split("\\n").find(line => line.includes('id: "book-v13:ch1:origin-power-mercenario"'));
assert.ok(mercenaryUnit?.includes('status: "VALIDADO"'), "Mercenário must be VALIDADO after E2E and visual evidence pass");
assert.ok(mercenaryUnit?.includes("mercenary-position-combat.mjs") && mercenaryUnit.includes("scripts/mercenary-position-combat.test.mjs"), "Mercenário must retain implementation and unit-test references");
assert.ok(e2e.includes("Mercenário Posição de Combate grants and consumes one extra movement on the first scene turn"), "Mercenário must have a real Mesa E2E gate");
assert.ok(e2e.includes("33-mercenario-posicao-de-combate.png"), "Mercenário E2E must capture its visual evidence");
const militarUnit = coverage.includes('id: "book-v13:ch1:origin-power-militar"');
assert.ok(militarUnit, "Militar Para Bellum must be present in the canonical coverage inventory");
assert.ok(coverage.includes('status: "VALIDADO", implementationRefs: Object.freeze(["src/lib/ordem/militar-para-bellum.mjs"'), "Militar must be VALIDADO after its E2E evidence passes");
assert.ok(e2e.includes("Militar Para Bellum adds +2 only to firearm damage, not projectile damage"), "Militar must have a real Ficha E2E gate");
assert.ok(e2e.includes("34-militar-para-bellum.png"), "Militar E2E must capture its visual evidence");
const operarioUnit = coverage.split("\\n").find(line => line.includes('id: "book-v13:ch1:origin-power-operario"'));
assert.ok(operarioUnit?.includes('status: "VALIDADO"'), "Operário must be VALIDADO after E2E and visual evidence pass");
assert.ok(operarioUnit?.includes("operario-ferramenta-de-trabalho.mjs") && operarioUnit.includes("scripts/operario-ferramenta-de-trabalho.test.mjs"), "Operário must retain implementation and unit-test references");
assert.ok(e2e.includes("Operário Ferramenta de Trabalho grants +1 attack, damage and threat margin only to the selected weapon"), "Operário must have a real Ficha E2E gate");
assert.ok(e2e.includes("35-operario-ferramenta-de-trabalho.png"), "Operário E2E must capture its visual evidence");

assert.ok(progressTest.includes("BOOK_INTEGRATION_PROGRESS.atomicUnitsValidated, 43"));
const peLimitUnit = coverage.split("\\n").find(line => line.includes('id: "book-v13:ch1:pe-limit-table-1-2"'));
assert.ok(peLimitUnit?.includes('status: "VALIDADO"') && peLimitUnit.includes("53354061614") && peLimitUnit.includes("18488264218"), "Table 1.2 must be VALIDADO with the successful real-Ficha CI and visual artifact");
assert.ok(coverageTest.includes('assert.equal(peLimitTable?.status, "VALIDADO")') && coverageTest.includes('36-limite-pe-turno-tabela-1-2.png'), "Table 1.2 coverage test must require the real-Ficha visual evidence");
const nexBoundaryUnit = coverage.split("\\n").find(line => line.includes('id: "book-v13:ch1:nex-100-desconjuracao-boundary"'));
assert.ok(nexBoundaryUnit?.includes('status: "VALIDADO"') && nexBoundaryUnit.includes("53354061614") && nexBoundaryUnit.includes("18488264218"), "NEX 100 boundary must be VALIDADO with the successful real-Ficha CI and visual artifact");
assert.ok(coverageTest.includes('assert.equal(nex100Boundary?.status, "VALIDADO")') && coverageTest.includes('37-nex-100-desconjuracao-boundary.png'), "NEX 100 coverage test must require the reload screenshot evidence");
console.log("Livro v1.3 page 23 PE-limit and NEX 100 integration contracts passed.");
assert.ok(coverage.includes('id":"book-v13:ch1:combatente-power-treinamento-em-pericia"') && coverage.includes('status":"VALIDADO"'), "Combatente Treinamento em Perícia must be validated in the canonical inventory");
assert.ok(e2e.includes("Confirmar Treinamento em Perícia") && e2e.includes("persistedTraining.luta, 2") && e2e.includes("persistedTraining.fortitude, 2"), "Combatente skill-training E2E must assert both promoted skills survive reload");
console.log("Acadêmico and Combatente skill-training integration contracts passed.");


assert.match(e2e, /Criminoso O Crime Compensa transfers one found item to the next mission/);
assert.match(e2e, /Marcar como encontrado/);
assert.match(e2e, /Escolher para próxima missão/);
assert.match(e2e, /Relíquia Recuperada/);
assert.ok(e2e.includes("19-criminoso-o-crime-compensa-proxima-missao.png"));
const criminalGate = e2e.slice(
  e2e.indexOf('await gate("Criminoso O Crime Compensa transfers one found item to the next mission"'),
  e2e.indexOf('await gate("Policial Patrulha'),
);
assert.notEqual(criminalGate.length, 0, "Criminoso E2E gate must exist");
assert.ok(criminalGate.indexOf('Marcar como encontrado') >= 0, "Criminoso E2E must record an item found during the mission");
assert.ok(criminalGate.indexOf('Escolher para próxima missão') > criminalGate.indexOf('Marcar como encontrado'), "Criminoso E2E must select the found item after recording it");
assert.ok(criminalGate.indexOf('Relíquia Recuperada') >= 0, "Criminoso E2E must identify the transferred item");
assert.ok(criminalGate.indexOf('19-criminoso-o-crime-compensa-proxima-missao.png') > criminalGate.indexOf('Iniciar missão'), "Criminoso E2E evidence must be captured in the following mission");
const policeGate = e2e.slice(e2e.indexOf('await gate("Policial Patrulha adds +2 to the visible derived Defense"'), e2e.indexOf('await gate("Desgarrado Calejado'));
assert.ok(policeGate.indexOf('getByRole("tab", { name: /Ficha/ }).click()') > policeGate.indexOf('hasText: "Davi"'), "Policial E2E must open Ficha before asserting derived Defense");
const wandererGate = e2e.slice(e2e.indexOf('await gate("Desgarrado Calejado is visible in the created agent\'s maximum HP"'), e2e.indexOf('await gate("Acadêmico Saber é Poder'));
assert.ok(wandererGate.indexOf('getByRole("tab", { name: /Ficha/ }).click()') > wandererGate.indexOf('hasText: "Rui"'), "Desgarrado E2E must open Ficha before asserting vital resources");
console.log("Policial/Desgarrado E2E tab-navigation contract: 2 assertions passed.");
console.log("Criminoso UI/E2E/evidence integration contract: 9 assertions passed.");

assert.match(types, /missionInventorySnapshot/);
assert.match(types, /missionFoundItems/);
assert.match(types, /criminalItemBenefits/);
assert.match(interlude, /recordFoundItem:/);
assert.match(interlude, /chooseCriminalItem:/);
assert.match(interlude, /item, missionId, status: "pending"/);
assert.match(interlude, /item-was-already-in-inventory-at-mission-start/);
assert.match(interlude, /item-was-not-found-during-current-mission/);
assert.match(interlude, /status: "active" as const/);
assert.match(interlude, /benefit\.item as import\("\.\/types"\)\.Weapon/);
assert.match(interlude, /benefit\.item as import\("\.\/types"\)\.Gear/);
assert.match(sheet, /O Crime Compensa · Livro v1\.3, p\. 18/);
assert.match(sheet, /Marcar como encontrado/);
assert.match(sheet, /Escolher para próxima missão/);
assert.match(sheet, /O CRIME COMPENSA · ISENTO/);
assert.match(sheet, /isento do limite por patente nesta missão/);
assert.match(sheet, /d\.loadUsed/);
assert.match(persisted, /SIGILO_PERSIST_VERSION = 15/);
assert.match(persisted, /missionInventorySnapshot:/);
assert.match(persisted, /criminalItemBenefits:/);
assert.match(storeTests, /Criminoso can register only newly acquired inventory items/);
assert.match(storeTests, /item enters inventory at the next mission/);
assert.match(persistenceTests, /v13 migration preserves validated mission-found items and Criminal benefits/);
console.log("Criminoso O Crime Compensa store/UI/persistence contract: 20 assertions passed.");

const [cultistCatalog, cultistWizard, cultistTests, ritualData, ritualSheet, ritualTest, ritualFactory] = await Promise.all([
  read("src/lib/ordem/paranormal-powers.mjs"),
  read("src/components/sigilo/wizard.tsx"),
  read("scripts/paranormal-powers.test.mjs"),
  read("src/lib/ordem/data.ts"),
  read("src/components/sigilo/sheet.tsx"),
  read("scripts/ritual-shortcuts.test.mjs"),
  read("src/lib/ordem/factory.ts"),
]);
assert.match(cultistCatalog, /export const PARANORMAL_POWERS/);
assert.match(cultistCatalog, /requiredCount/);
assert.match(cultistCatalog, /getEligibleParanormalPowers/);
assert.match(cultistCatalog, /initialCultistSanity/);
assert.match(cultistWizard, /getEligibleParanormalPowers/);
assert.match(cultistWizard, /Escolha um poder paranormal/);
assert.match(cultistWizard, /initialCultistSanity\(agent\.san\)/);
assert.match(cultistWizard, /const cultistPowerChoicesValid = selectedParanormalPower\?\.id === "aprender-ritual"/);
assert.match(cultistWizard, /selectedCultistRitual\?\.circle === 1 && !occultistRitualChoices\.includes\(cultistRitualChoice\)/, "Cultista must only select an eligible first-circle ritual not already granted at creation");
assert.match(cultistWizard, /originId === "cultista" && !cultistPowerChoicesValid/);
assert.match(cultistTests, /elemental prerequisites/);
assert.match(cultistTests, /one existing Knowledge power satisfies the one-power prerequisite/);
assert.match(cultistTests, /half normal class Sanity/);
assert.match(e2e, /Cultista Arrependido/);
assert.match(e2e, /getByRole\("region", \{ name: "Escolha um poder paranormal" \}\)\.getByLabel\("Poder paranormal"\)/, "Cultista E2E must target the accessible power label, not an ambiguous select");
assert.match(e2e, /powerSelect\.inputValue\(\), "aprender-ritual"/, "Cultista E2E must assert the selected Learn Ritual native select value");
assert.ok(e2e.indexOf("Cultist agent must be stored in the persisted app state") < e2e.indexOf("const readPowerCard"), "Cultista E2E must inspect persisted power before asserting sheet rendering");
assert.match(e2e, /Cultist Resistir a Elemento keeps resistance 10 while NEX 50 affinity remains pending/);
const cultistPowerGate = e2e.slice(
  e2e.indexOf('await gate("Cultist paranormal power selection and initial half-Sanity persist after reload"'),
  e2e.indexOf('await gate("Cultist Resistir a Elemento keeps resistance 10 while NEX 50 affinity remains pending"'),
);
assert.match(cultistPowerGate, /getByRole\("radio", \{ name: \/Especialista\/ \}\)/, "initial half-Sanity E2E must explicitly select Specialist (16 -> 8)");
assert.match(cultistPowerGate, /classId: candidates\[0\]\.classId/);
assert.match(cultistPowerGate, /persistedAgent\.classId, "especialista"/);
const cultistTranscenderGate = e2e.slice(
  e2e.indexOf('await gate("Cultist Resistir a Elemento keeps resistance 10 while NEX 50 affinity remains pending"'),
  e2e.indexOf('await gate("Artist Magnum Opus'),
);
assert.match(cultistTranscenderGate, /getByRole\("radio", \{ name: \/Combatente\/ \}\)/, "Transcender E2E must explicitly select Combatente");
assert.match(cultistTranscenderGate, /Luta ou Pontaria/);
assert.match(cultistTranscenderGate, /Fortitude ou Reflexos/);
assert.match(cultistTranscenderGate, /stored\?\.classId, "combatente"/);
assert.match(e2e, /elementalResistances/);
assert.match(e2e, /23-cultista-resistir-elemento\.png/);
assert.match(e2e, /input\.value === "Aprender Ritual"/, "Cultista E2E must locate Learn Ritual by its controlled input value, not inner text");
assert.match(e2e, /await page\.waitForFunction\(\(\) => \[\.\.\.document\.querySelectorAll\("\.sigilo-ability-card"\)\]/, "Cultista E2E must wait for the rendered ability input value before checking the ficha");
assert.ok(e2e.includes(String.raw`const freeTarget = Number(statusText.match(/\/(\d+)/)?.[1] ?? 0);`), "Cultista E2E must parse the free-skill target with a valid regular expression");
console.log("Cultista Arrependido catalog/creation/sanity contract: 12 assertions passed.");

const [affinityRule, affinityStore, storeMutations, affinityStoreTests, versatilityRule, combatentePowers, combatentePowerTests, combatenteTrailTests, combatenteTrails, favoriteWeaponMutationTests] = await Promise.all([
  read("src/lib/ordem/paranormal-powers.mjs"),
  read("src/lib/ordem/store-paranormal-affinity.ts"),
  read("src/lib/ordem/store-agent-mutations.ts"),
  read("scripts/paranormal-affinity-store.test.ts"),
  read("src/lib/ordem/combatente-versatility.mjs"),
  read("src/lib/ordem/combatente-powers.mjs"),
  read("scripts/combatente-powers.test.mjs"),
  read("scripts/combatente-trails.test.mjs"),
  read("src/lib/ordem/combatente-trails.mjs"),
  read("scripts/ordem-store-agent-mutations.test.ts"),
]);
assert.match(types, /pendingAffinity\?: AffinityElementId/);
assert.match(affinityRule, /PARANORMAL_AFFINITY_ELEMENTS/);
assert.match(affinityRule, /choosePendingParanormalAffinity/);
assert.match(affinityRule, /agent\.nex < 50/);
assert.match(affinityRule, /affinity-choice-already-made/);
assert.match(affinityStore, /chooseParanormalAffinity/);
assert.match(contract, /chooseParanormalAffinity: \(agentId: string, element: AffinityElementId\)/);
assert.match(storeMutations, /next\.affinity = agent\.affinity/);
assert.match(storeMutations, /next\.pendingAffinity = agent\.pendingAffinity/);
assert.match(sheet, /Conexão elemental · NEX 50%/);
assert.match(sheet, /function Ficha\(\{ agent \}: \{ agent: Agent \}\) \{[\s\S]*?const chooseParanormalAffinity = useSigilo\(\(s\) => s\.chooseParanormalAffinity\);/);
assert.match(sheet, /function Ficha\(\{ agent \}: \{ agent: Agent \}\) \{[\s\S]*?const \[affinityFeedback, setAffinityFeedback\] = useState\(""\);/);
assert.match(sheet, /Escolha uma vez entre Conhecimento, Energia, Morte ou Sangue/);
assert.match(e2e, /pendingAffinity: candidates\[0\]\.pendingAffinity/);
assert.match(e2e, /pending affinity choice must remain visible after reload/);
assert.ok(!e2e.includes('getByLabel("NEX")'), "E2E must use exact matching for the NEX selector because the affinity label also contains NEX");
assert.equal((e2e.match(/getByLabel\("NEX", \{ exact: true \}\)/g) || []).length, 8, "all eight NEX selectors must use exact label matching");
assert.match(e2e, /the NEX 50 connection must not awaken affinity immediately/);
assert.match(e2e, /pending affinity must not raise Resistir a Elemento yet/);
assert.match(persistenceTests, /v15 migration preserves legacy affinity/);
assert.match(affinityStoreTests, /dedicated affinity store action records an immutable pending choice/);
assert.match(affinityRule, /resolveParanormalPowerAcquisition/);
assert.match(affinityRule, /paranormal-ritual-limit-reached/);
assert.match(affinityStore, /acquireCombatenteTranscender/);
assert.match(contract, /acquireCombatenteTranscender/);
assert.match(storeMutations, /next\.transcender = agent\.transcender/);
assert.match(sheet, /const acquireCombatenteTranscender = useSigilo/);
assert.match(sheet, /Poder paranormal de Transcender/);
assert.match(sheet, /Confirmar Transcendência/);
assert.match(affinityStoreTests, /Transcender atomically records the Combatente slot/);
assert.match(affinityStore, /chooseCombatenteVersatility/);
assert.match(affinityStore, /getCombatentePowerEligibility, getCombatentePowerSlots/);
assert.match(affinityStore, /choice\.trailId === current\.trilhaId/);
assert.match(contract, /chooseCombatenteVersatility: \(agentId: string, choice: CombatenteVersatilityChoice\)/);
assert.match(versatilityRule, /agent\.nex < 50/);
assert.match(versatilityRule, /COMBATENTE_TRAILS\.filter\(\(trail\) => trail\.id !== agent\.trilhaId\)/);
assert.match(versatilityRule, /first\.id/);
assert.match(combatentePowers, /requireSlot = true/);
assert.match(combatentePowers, /combatente-versatility:power:/);
assert.match(storeMutations, /combatente-versatility:/);
assert.match(sheet, /Versatilidade do Combatente/);
assert.match(sheet, /Confirmar Versatilidade/);
assert.match(sheet, /paranormalPowerId: selectedVersatilityPower\?\.power\.id === "transcender" \? versatilityParanormalPowerId/);
assert.match(affinityStoreTests, /Versatility Transcender uses the shared resolver/);
assert.match(affinityStoreTests, /regular power slot/);
assert.match(combatentePowerTests, /Versatilidade NEX 50 exposes Combatente powers independently/);
assert.match(combatenteTrailTests, /Versatilidade offers only the first power of a different Combatente trail/);
assert.match(combatenteTrailTests, /A Favorita reduces exactly one weapon category without going below zero/);
assert.match(combatenteTrailTests, /A Favorita requires a registered favorite weapon/);
assert.match(affinityStoreTests, /Versatility A Favorita requires a real weapon/);
assert.match(combatenteTrails, /effectiveWeaponCategory/);
assert.match(combatenteTrails, /favoriteWeaponId/);
assert.match(combatenteTrails, /selectedFavorite/);
assert.match(sheet, /effectiveWeaponCategory\(w\.category, favorite\)/);
assert.match(sheet, /data-effective-category=\{effectiveCategory\}/);
assert.match(sheet, /cat\. \{roman\(effectiveCategory\)\}/);
assert.match(sheet, /disabled=\{favorite\}/);
assert.match(sheet, /Arma favorita da Versatilidade/);
assert.match(sheet, /Arma favorita do Aniquilador/);
assert.match(versatilityRule, /favoriteWeaponId/);
assert.match(affinityStore, /favoriteWeaponId: choice\.favoriteWeaponId/);
assert.match(storeMutations, /preserveVersatilityFavoriteWeapon/);
assert.match(favoriteWeaponMutationTests, /a recorded Versatility A Favorita weapon cannot be changed through a generic patch/);
const versatilityE2E = e2e.slice(
  e2e.indexOf('await gate("Cultist Resistir a Elemento keeps resistance 10 while NEX 50 affinity remains pending"'),
  e2e.indexOf('await gate("Artist Magnum Opus'),
);
assert.match(versatilityE2E, /getByLabel\("Trilha", \{ exact: true \}\)\.selectOption\("aniquilador"\)/);
assert.match(versatilityE2E, /getByRole\("tab", \{ name: \/Ficha\/ \}\)\.click\(\)/, "Versatility E2E must open the editable Ficha tab after reload");
assert.match(versatilityE2E, /Tipo de escolha da Versatilidade/);
assert.match(versatilityE2E, /Poder de Combatente da Versatilidade/);
assert.match(versatilityE2E, /Poder paranormal recebido por Versatilidade/);
assert.match(versatilityE2E, /combatente-versatility:power:transcender/);
assert.match(versatilityE2E, /combatente-versatilidade/);
assert.match(versatilityE2E, /sanBeforeVersatility/);
assert.match(versatilityE2E, /acquiredState\?\.san <= sanBeforeVersatility/);
assert.match(versatilityE2E, /regularPowerRecords\?\.length, 0/);
assert.match(favoriteWeaponMutationTests, /A Favorita selected through the main Aniquilador trail is equally protected/);
assert.match(versatilityE2E, /Versatilidade já escolhida e registrada na ficha/);
const favoriteTrailE2E = e2e.slice(
  e2e.indexOf('await gate("Combatente trail ability registration is gated and persists after reload"'),
  e2e.indexOf('await gate("Combatente powers consume only earned milestones and persist after reload"'),
);
assert.match(favoriteTrailE2E, /getByRole\("button", \{ name: "Fuzil", exact: true \}\)\.click\(\)/);
assert.match(favoriteTrailE2E, /Arma favorita do Aniquilador/);
assert.match(favoriteTrailE2E, /Fuzil · categoria II/);
assert.match(favoriteTrailE2E, /favoriteWeaponId/);
assert.match(favoriteTrailE2E, /data-effective-category="1"/);
assert.match(favoriteTrailE2E, /CATEGORIA II → I · ARMA FAVORITA/);
assert.match(favoriteTrailE2E, /getByRole\("button", \{ name: "Soltar", exact: true \}\)\.isDisabled\(\)/);
assert.match(favoriteTrailE2E, /A Favorita weapon cannot be removed while the benefit is active/);
assert.match(e2e, /awakening affinity alone does not upgrade Resistir a Elemento; a second matching power record is required/);
console.log("NEX 50 Affinity, Combatente Versatility and source-aware Transcender store/UI/E2E contracts passed.");


assert.match(ritualData, /name: "Cicatrização", element: "morte"/);
assert.match(ritualData, /name: "Coincidência Forçada", element: "energia"/);
assert.match(ritualData, /name: "Embaralhar", element: "energia"/);
assert.match(ritualData, /name: "Cinerária", element: "medo"/);
assert.match(ritualFactory, /name: "Cicatrização",[^]*?element: "morte",[^]*?3d8\+3 PV/, "Heitor seed must use official Morte Cicatrização data");
assert.match(ritualFactory, /name: "Embaralhar",[^]*?element: "energia",[^]*?três cópias ilusórias[^]*?\+6 na Defesa/, "Heitor seed must use official Energia Embaralhar data");
assert.match(ritualSheet, /range: "Consultar livro", duration: "Consultar livro"/);
assert.ok(ritualTest.includes("official ${element} first-circle ritual list must match Livro v1.3 p. 122"), "ritual test must assert the official first-circle per-element list");
assert.match(ritualTest, /firstCircle\.length, 29/);
assert.match(ritualTest, /secondCircle\.length, 22/);
assert.match(ritualTest, /thirdCircle\.length, 17/);
assert.match(ritualTest, /secondCircle\.every\(entry => entry\.cost === 3\)/);
assert.match(ritualTest, /thirdCircle\.every\(entry => entry\.cost === 6\)/);
assert.match(ritualData, /name: "Aprimorar Mente", element: "conhecimento", circle: 2, cost: 3/);
assert.match(ritualData, /name: "Alterar Memória", element: "conhecimento", circle: 3, cost: 6/);
assert.match(ritualData, /name: "Dissipar Ritual", element: "medo", circle: 3, cost: 6/);

assert.match(ritualData, /name: "Arma Atroz", element: "sangue"[^]*?\+2 em testes de ataque[^]*?multiplicador de crítico/);
assert.match(ritualData, /name: "Armadura de Sangue", element: "sangue"[^]*?\+5 na Defesa[^]*?resistência 10/);
assert.match(ritualData, /name: "Corpo Adaptado", element: "sangue"[^]*?calor e frio extremos[^]*?respirar na água/);
assert.match(ritualData, /name: "Distorcer Aparência", element: "sangue"[^]*?\+10 em Enganação[^]*?seres escolhidos/);
assert.match(ritualData, /name: "Fortalecimento Sensorial", element: "sangue"[^]*?Investigação, Luta, Percepção e Pontaria[^]*?surpreendido e desprevenido/);
assert.match(ritualData, /name: "Ódio Incontrolável", element: "sangue"[^]*?resistência 5[^]*?ataque corpo a corpo adicional[^]*?metade do dano/);
assert.equal((ritualData.match(/Consulte a descrição oficial/g) || []).length, 0, "all first-circle rituals must have official descriptions");
assert.match(ritualTest, /firstCircle\.length, 29/);
assert.match(ritualTest, /firstCircle\.filter\(entry => entry\.text\.includes\("Consulte a descrição oficial"\)\)\.length, 0/);

assert.match(ritualData, /name: "Cinerária", element: "medo"[^]*?nuvem de 6 m de raio[^]*?DT aumentada em \+5[^]*?custam –2 PE[^]*?dano maximizado/);
console.log("Cinerária first-circle ritual source contract: 1 assertion passed.");
console.log("Blood first-circle ritual source and test contract: 9 assertions passed.");
console.log("Cultista first-circle ritual catalog contract: 7 assertions passed.");

const amnesicGate = e2e.slice(
  e2e.indexOf('await gate("Amnesic Vislumbres is once per session and persists after reload"'),
  e2e.indexOf('await gate("', e2e.indexOf('await gate("Amnesic Vislumbres is once per session and persists after reload"') + 20),
);
assert.match(amnesicGate, /sigilo-wizard-subpanel/, "Amnésico must retain manual origin-skill selection");
const engineerGate = e2e.slice(
  e2e.indexOf('await gate("Engineer Favorite Tool reduces only one non-weapon gear category and persists"'),
  e2e.indexOf('await gate("manual dice roll produces a visible result"'),
);
assert.notEqual(engineerGate.length, 0, "Engineer Favorite Tool E2E gate must exist");
assert.match(engineerGate, /Aumentar " \+ attribute/, "Engineer E2E must distribute initial attribute points before advancing the wizard");
assert.doesNotMatch(engineerGate, /sigilo-wizard-subpanel/, "Engineer E2E must not select manual origin skills when the origin grants a fixed skill set");
assert.doesNotMatch(engineerGate, /fixed origin skill set[^]*?getByRole\("button", \{ name: "Continuar" \}\)\.click\(\);[^]*?getByRole\("button", \{ name: "Continuar" \}\)\.click\(\);/, "Engineer E2E must skip the absent manual origin-skill wizard step");
assert.match(e2e, /getByRole\("button", \{ name: "Mais", exact: true \}\)/, "Dice E2E navigation must use an exact accessible-name locator");
assert.match(types, /favoriteToolGearId\?: string/);
assert.match(sheet, /Ferramenta favorita/);
assert.match(sheet, /effectiveGearCategory\(g\.category, agent\.originId === "engenheiro" && agent\.favoriteToolGearId === g\.id\)/);
assert.match(sheet, /aria-label={`Categoria do item/);
assert.match(engineerGate, /Ferramenta de Campo · categoria II/);
assert.match(engineerGate, /\[\["Ferramenta de Campo", "1"\], \["Kit de Reparo", "2"\]\]/);
assert.match(engineerGate, /favoriteOptions\.every\(\(label\) => !\/Faca\//);
assert.match(engineerGate, /favoriteToolGearId, "favorite selection must persist after reload"/);
assert.match(engineerGate, /favoriteToolGearId: candidates\[0\]\.favoriteToolGearId/);
assert.match(engineerGate, /24-engenheiro-ferramenta-favorita\.png/);
assert.match(engineerGate, /select\[aria-label="Ferramenta favorita"\].*value === ""/);
const engineerUnit = coverage.split("\n").find(line => line.includes('id: "book-v13:ch1:origin-power-engenheiro"'));
assert.ok(engineerUnit?.includes('status: "VALIDADO"'), "Engineer must be VALIDADO after the dedicated E2E evidence passed");
assert.ok(engineerUnit?.includes("engineer-favorite-tool.test.mjs") && engineerUnit.includes("52608406859"), "Engineer must retain unit tests and CI #71 evidence");
console.log("Engenheiro Ferramenta Favorita UI/E2E/persistence contract: 11 assertions passed.");


