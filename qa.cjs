const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 880, height: 550 } });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (err) => console.error(err.message));
    await p.goto(
      process.argv[2] ||
        require("url").pathToFileURL(process.cwd() + "/dist/index.html").href,
    );
    const shot = async (n) => {
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
      await p.screenshot({ path: "qa/" + n + ".jpg", quality: 84 });
    };
    await shot("title");
    await p.click("#play");
    await shot("terminal");
    await p.click("#terminalNext");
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
      if (B.open(data, "shop") || B.open(data, "fish") || B.open(data, "dive"))
        throw Error("premature unlock");
      interact(people[0]);
      close();
      interact(people[1]);
      close();
      for (const id of ["apple", "wood"])
        interact(resources.find((r) => r.id === id && r.model.visible));
      teleport(false, 0, 0);
      interact(candidates().find((c) => c.type === "feast"));
      if (!data.story.ready || !B.open(data, "beacon"))
        throw Error("feast failed");
      close();
      teleport(false, 0, 4);
      data.stage = 3;
      refresh();
      save();
    });
    await shot("village");
    assert.ok(await p.evaluate(() => world.spots.every((p) => clearAt(p))));

    await p.keyboard.down("d");
    await p.waitForTimeout(500);
    await p.keyboard.up("d");
    assert.ok(await p.evaluate(() => pos.x > 0));
    await p.evaluate(() => {
      teleport(false, 1.6, 4);
      interact(candidates()[0]);
    });
    await p.keyboard.press("i");
    await shot("bag");
    await p.keyboard.press("Escape");
    for (let [n, x, z] of [
      ["coast", 0, 20],
      ["forest", -13, -8],
      ["character", 0, 4],
      ["sunset", 0, 3],
      ["night", 3, 6],
      ["rain", 3, 3],
      ["home", 0, 2],
    ]) {
      await p.evaluate(
        ([n, x, z]) => {
          teleport(n === "home", x, z);
          hour = n === "night" || n === "sunset" ? n : "day";
          weather = n === "rain" ? "rain" : "clear";
          zoom = n === "character" ? 0.65 : 1;
        },
        [n, x, z],
      );
      await shot(n);
    }
    console.log(
      await p.evaluate(() => [
        renderer.info.render.calls,
        data.bag,
        resources.length,
        world.spots.map((p) => [p.type, clearAt(p)]),
      ]),
    );
    await p.reload();
    await p.click("#play");
    assert.ok(await p.evaluate(() => data.bag.wood >= 1));
    await p.evaluate(() => {
      interact(people[0]);
      close();
      interact(world.spots.find((s) => s.type === "home"));
    });
    await p.click("[data-do=enter]");
    assert.ok(await p.evaluate(() => inside));
    await p.evaluate(() => {
      interact({ type: "exit" });
      act("gather", "wood");
      act("gather", "stone");
      act("gather", "wood");
      act("craft", "stool");
      teleport(true, 0, 0);
      place("stool");
      close();
    });
    assert.equal(await p.evaluate(() => data.placed.length), 3);
    await p.evaluate(() =>
      interact({
        ...data.placed.at(-1),
        source: data.placed.at(-1),
        type: "placed",
      }),
    );
    await p.click("[data-do=dye]");
    await shot("furnished");
    await p.reload();
    await p.click("#play");
    assert.equal(await p.evaluate(() => data.placed.length), 3);
    assert.equal(await p.evaluate(() => data.placed.at(-1).dye), 1);
    console.log("Placement and dye persisted");
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
