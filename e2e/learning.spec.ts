import { expect, test } from "@playwright/test";

const lessons = [
	{ slug: "html-history-and-modern-use", title: "HTML" },
	{ slug: "css-history-and-modern-use", title: "CSS" },
	{ slug: "javascript-history-and-modern-use", title: "JavaScript" },
	{ slug: "python-beginners-guide", title: "Python" },
	{ slug: "cpp-beginners-guide", title: "C++" },
	{ slug: "git-and-github-guide", title: "Git and GitHub" },
	{ slug: "databases-and-mysql-guide", title: "Databases and MySQL" },
];

test("all programming lessons share, persist, and update progress", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 });

	for (let index = 0; index < lessons.length; index += 1) {
		const lesson = lessons[index];
		await page.goto(`/blogs/${lesson.slug}`, {
			waitUntil: "domcontentloaded",
		});
		const progress = page.getByRole("region", { name: "Learning progress" });
		await expect(
			progress.getByText("Saved in this browser. No account needed."),
		).toBeVisible();
		await expect(progress).toContainText(`${index}/${lessons.length} lessons completed`);

		await progress
			.getByRole("button", {
				name: `Mark ${lesson.title} lesson as completed`,
			})
			.click();
		await expect(progress).toContainText(`${index + 1}/${lessons.length} lessons completed`);
		await expect(
			progress.getByRole("progressbar", {
				name: "Completed learning lessons",
			}),
		).toHaveAttribute(
			"aria-valuenow",
			String(Math.round(((index + 1) / lessons.length) * 100)),
		);

		await page.reload({ waitUntil: "domcontentloaded" });
		await expect(
			page
				.getByRole("region", { name: "Learning progress" })
				.getByRole("button", {
					name: `Reopen ${lesson.title} lesson as incomplete`,
				}),
		).toHaveAttribute("aria-pressed", "true");
	}

	const progress = page.getByRole("region", { name: "Learning progress" });
	await expect(progress).toContainText("100% complete");
	await progress
		.getByRole("button", { name: "Reopen HTML lesson as incomplete" })
		.click();
	await expect(progress).toContainText("6/7 lessons completed");
	await expect(
		progress.getByRole("progressbar", {
			name: "Completed learning lessons",
		}),
	).toHaveAttribute("aria-valuenow", "86");
});

test("learning progress remains interactive when browser storage is disabled", async ({
	page,
}) => {
	await page.addInitScript(() => {
		Object.defineProperty(window, "localStorage", {
			get() {
				throw new Error("Storage disabled for this test");
			},
		});
	});
	await page.goto("/blogs", { waitUntil: "domcontentloaded" });

	const progress = page.getByRole("region", { name: "Learning progress" });
	await progress
		.getByRole("button", { name: "Mark HTML lesson as completed" })
		.click();
	await expect(progress).toContainText("1/7 lessons completed");
	await progress
		.getByRole("button", { name: "Mark CSS lesson as completed" })
		.click();
	await expect(progress).toContainText("2/7 lessons completed");
});

test("existing and corrupted saved progress is handled without losing valid lessons", async ({
	page,
}) => {
	await page.goto("/blogs", { waitUntil: "domcontentloaded" });
	await page.evaluate(() => {
		localStorage.setItem(
			"portfolio-learning-progress-v1",
			JSON.stringify({
				"html-history-and-modern-use": {
					progress: 100,
					completed: true,
				},
				"python-beginners-guide": {
					progress: 55,
					completed: false,
					score: 2,
				},
			}),
		);
	});
	await page.reload({ waitUntil: "domcontentloaded" });

	let progress = page.getByRole("region", { name: "Learning progress" });
	await expect(progress).toContainText("1/7 lessons completed");
	await expect(
		progress.getByRole("button", {
			name: "Reopen HTML lesson as incomplete",
		}),
	).toHaveAttribute("aria-pressed", "true");
	await expect(progress.getByText("55% read")).toBeVisible();

	await progress
		.getByRole("button", { name: "Mark CSS lesson as completed" })
		.click();
	const savedRecords = await page.evaluate(() =>
		JSON.parse(localStorage.getItem("portfolio-learning-progress-v1") ?? "{}"),
	);
	expect(savedRecords["html-history-and-modern-use"].completed).toBe(true);
	expect(savedRecords["python-beginners-guide"].score).toBe(2);
	expect(savedRecords["css-history-and-modern-use"].completed).toBe(true);

	await page.evaluate(() =>
		localStorage.setItem("portfolio-learning-progress-v1", "{bad json"),
	);
	await page.reload({ waitUntil: "domcontentloaded" });
	progress = page.getByRole("region", { name: "Learning progress" });
	await expect(progress).toContainText("0/7 lessons completed");
	await page.waitForTimeout(300);
	await progress
		.getByRole("button", { name: "Mark HTML lesson as completed" })
		.click();
	await expect(progress).toContainText("1/7 lessons completed");
});

test("HTML lesson previews edited markup and saves learning progress", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.goto("/blogs/html-history-and-modern-use", {
		waitUntil: "domcontentloaded",
	});

	const editor = page.getByRole("textbox", { name: "Editable HTML source" });
	await editor.fill("<article><h1>My page</h1><p>Learning by trying.</p></article>");

	await expect(
		page
			.frameLocator('iframe[title="Live preview of edited HTML"]')
			.getByRole("heading", { name: "My page" }),
	).toBeVisible();
	await expect(page.getByText("<h1>", { exact: false }).first()).toBeVisible();

	const check = page.getByRole("region", {
		name: "HTML structure and semantics",
	});
	await check
		.getByRole("button", { name: "The structure and meaning of page content" })
		.click();
	await expect(check.getByRole("status")).toContainText("Correct.");

	await page.getByText("On this page").click();
	await page.getByRole("button", { name: "Mark as completed" }).click();
	await expect(
		page.getByRole("button", { name: "Completed · click to reopen" }),
	).toBeVisible();
	await expect
		.poll(() =>
			page.evaluate(() =>
				JSON.parse(
					localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
				)["html-history-and-modern-use"]?.completed,
			),
		)
		.toBe(true);
});

test("Python lesson advances through an explicitly simulated trace", async ({
	page,
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto("/blogs/python-beginners-guide", {
		waitUntil: "domcontentloaded",
	});

	await expect(
		page.getByText(/manually prepared trace.*not a Python interpreter/i),
	).toBeVisible();
	for (let step = 0; step < 5; step += 1) {
		await page.getByRole("button", { name: "Next step" }).click();
	}
	await expect(page.getByText("Step 6 of 6")).toBeVisible();
	await expect(
		page.getByText("Program output at this point", { exact: true }),
	).toBeVisible();
	await expect(page.getByText("6", { exact: true }).last()).toBeVisible();

	const check = page.getByRole("region", {
		name: "Variables, loops, and indentation",
	});
	await check
		.getByRole("button", { name: "Text (a string)" })
		.click();
	await expect(check.getByRole("status")).toContainText("Correct.");
});

test("Git lesson visualizes the staging area and a merge conflict", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/blogs/git-and-github-guide", {
		waitUntil: "domcontentloaded",
	});

	await page.waitForTimeout(300);
	const workflow = page.getByRole("region", {
		name: "Interactive Git workflow diagram",
	});
	const stageButton = workflow.getByRole("button", { name: "2. Stage" });
	await stageButton.click();
	await expect(stageButton).toHaveAttribute("aria-pressed", "true");
	await expect(workflow.getByRole("status")).toHaveText(
		"git add selects the change for the next commit.",
	);
	await expect(workflow.getByText("README.md", { exact: true })).toBeVisible();

	await workflow.getByRole("button", { name: "Show merge conflict" }).click();
	await expect(workflow.getByText(/same lines edited/)).toBeVisible();

	const check = page.getByRole("region", { name: "Git workflow basics" });
	await check
		.getByRole("button", {
			name: "Selects its changes for the next commit",
		})
		.click();
	await expect(check.getByRole("status")).toContainText("Correct.");
});

test("database lesson runs the sample JOIN and renders related rows", async ({
	page,
}) => {
	await page.setViewportSize({ width: 430, height: 932 });
	await page.goto("/blogs/databases-and-mysql-guide", {
		waitUntil: "domcontentloaded",
	});

	await page.getByRole("button", { name: "Join tables" }).click();
	await page.getByRole("button", { name: "Run sample query" }).click();

	const results = page.getByRole("region", { name: "SQL query results" });
	await expect(results.getByText("Maya")).toBeVisible();
	await expect(results.getByText("Things Fall Apart")).toBeVisible();
	await expect(results.getByText("2 rows returned")).toBeVisible();

	const check = page.getByRole("region", {
		name: "Tables, keys, and queries",
	});
	await check
		.getByRole("button", { name: "A unique row in its table" })
		.click();
	await expect(check.getByRole("status")).toContainText("Correct.");
});
