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
    await p.selectOption("#hat", "straw");
    await p.click("[data-do=begin]");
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
    assert.deepEqual(errors, []);
    console.log(
      "Mobile: style, journal, kitchen, corn harvest, 3 voyages and saves passed",
    );
  } finally {
    await b.close();
  }
})();
