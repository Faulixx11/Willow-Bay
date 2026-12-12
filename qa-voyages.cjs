const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    p.setDefaultTimeout(9000);
    await p.goto(
      process.argv[2] ||
        require("url").pathToFileURL(process.cwd() + "/dist/index.html").href,
    );
    await p.click("#play");
    await p.click("#terminalNext");
    await p.selectOption("#hat", "straw");
    for (let step = 1; step < 4; step++) await p.click("#terminalNext");
    await p.click("[data-do=camp][data-key='0']", { timeout: 15000 });
    assert.deepEqual(
      await p.evaluate(() => {
        close();
        teleport(false, 0, 4);
        return [data.story.camp, people.filter((x) => x.model.visible).length];
      }),
      [0, 2],
    );
    // Continue the existing regression suite with its required unlocks.
    await p.evaluate(() => {
      data.story.ready = true;
      data.stage = 4;
      refresh();
      save();
    });
    await p.click("#goal");
    assert.equal(await p.locator("[data-do=travel]").count(), 0);
    await p.click("[data-do=kitchen]");
    assert.equal(await p.locator("[data-do=cook]").count(), 8);
    await p.evaluate(() => {
      close();
      data.stage = 8;
      data.bag.cornSeed = 1;
      angle = 0;
      place("cornSeed");
      data.garden[0].at -= 130000;
      interact(candidates().find((x) => x.type === "garden"));
    });
    assert.equal(await p.evaluate(() => data.bag.corn), 1);
    for (let i = 0; i < 3; i++) {
      await p.click("#goal");
      await p.click('[data-do=travel][data-key="' + i + '"]');
      await p.waitForTimeout(300);
      await p.screenshot({ path: "qa/island" + i + ".jpg" });
      await p.evaluate(() => {
        const q = voyages.points[0];
        pos.x = q.x;
        pos.z = q.z;
        use();
      });
      assert.equal(
        await p.evaluate(() => voyages.points[0].model.visible),
        false,
      );
      await p.click("#goal");
      await p.click("[data-do=return]");
    }
    await p.reload();
    await p.click("#play");
    assert.deepEqual(
      await p.evaluate(() => [data.hat, Object.keys(data.trips).length]),
      ["straw", 3],
    );
    await p.click("#goal");
    await p.click("[data-do=dive]");
    await p.click("[data-key=enter0]");
    await p.click("[data-key=down]");
    await p.screenshot({ path: "qa/dive.jpg" });
    await p.click("[data-key=shore]");
    await p.evaluate(() => {
      data.house = 3;
      data.collection = ["stone", "wood", "apple", "flower", "shell"];
      menu("journal");
    });
    await p.click("[data-do=hotel]");
    await p.click("[data-key=wall]");
    await p.screenshot({ path: "qa/studio.jpg" });
    await p.click("[data-do=lobby]");
    assert.equal(await p.evaluate(() => lobby() && reception.visible), true);
    await p.evaluate(() => {
      pos.z = -0.3;
      use();
    });
    await p.waitForSelector("[data-key=wall]");
    await p.evaluate(() => {
      teleport(false, 0, 4);
      menu("home");
    });
    await p.click('[data-do=enter][data-key="1"]');
    await p.evaluate(() => {
      data.bag.stool = 1;
      angle = Math.PI;
      place("stool");
    });
    assert.equal(await p.evaluate(() => data.placed.at(-1).room), 1);
    await p.evaluate(() => teleport(true, 0, 1.5));
    assert.equal(
      await p.evaluate(() => props.get(data.placed.at(-1)).visible),
      false,
    );
    await p.evaluate(() => {
      teleport(false, 0, 4);
      menu("land");
    });
    await p.waitForSelector("[data-do=landAction]");
    await p.evaluate(() => menu("bank"));
    await p.click("[data-do=deposit][data-key=all]");
    assert.equal(await p.evaluate(() => data.coins), 0);
    await p.reload();
    await p.click("#play");
    assert.ok(
      await p.evaluate(() => data.bank > 0 && data.placed.at(-1).room === 1),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Mobile: style, journal, kitchen, corn harvest, 3 voyages and saves passed",
    );
  } finally {
    await b.close();
  }
})();
