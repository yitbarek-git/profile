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

test("learning pages prioritize lesson content and persist reading separately", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.addInitScript(() => localStorage.clear());

	for (const lesson of lessons) {
		await page.goto(`/blogs/${lesson.slug}`, {
			waitUntil: "domcontentloaded",
		});
		const title = page.getByRole("heading", { level: 1 });
		const progress = page.locator(
			`details[aria-label="Learning progress for ${lesson.title}"]`,
		);
		await expect(title).toBeVisible();
		await expect(progress.locator("summary")).toBeVisible();
		await expect(progress.locator("summary")).toContainText("0% read");
		expect(
			await title.evaluate(
				(element, selector) =>
					Boolean(
						element.compareDocumentPosition(
							document.querySelector(selector)!,
						) & Node.DOCUMENT_POSITION_FOLLOWING,
					),
				`details[aria-label="Learning progress for ${lesson.title}"]`,
			),
		).toBe(true);
		await expect(progress.locator("button", { hasText: "Complete lesson" })).toHaveCount(0);

		await page.locator("[data-learning-end]").scrollIntoViewIfNeeded();
		await expect
			.poll(() =>
				page.evaluate(
					(slug) =>
						JSON.parse(
							localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
						)[slug]?.readToEnd,
					lesson.slug,
				),
			)
			.toBe(true);
		await expect(progress.locator("summary")).toContainText("100% read");
		await page.reload({ waitUntil: "domcontentloaded" });
		await expect(
			page.locator(
				`details[aria-label="Learning progress for ${lesson.title}"] summary`,
			),
		).toContainText("100% read");
	}

	await page.goto("/blogs", { waitUntil: "domcontentloaded" });
	const overview = page.getByRole("region", { name: "Learning progress" });
	await expect(overview).toContainText("0/7 lessons");
});

test("lesson completion requires end-of-content reading and a separate confirmation", async ({
	page,
}) => {
	await page.addInitScript(() => localStorage.clear());
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto("/blogs/css-history-and-modern-use", {
		waitUntil: "domcontentloaded",
	});

	const progress = page.locator(
		'details[aria-label="Learning progress for CSS"]',
	);
	await progress.locator("summary").click();
	await expect(progress.getByRole("status")).toContainText(
		"reach the end of the lesson content",
	);
	await expect(progress.getByRole("button", { name: "Complete lesson" })).toHaveCount(0);

	await page.locator("[data-learning-end]").scrollIntoViewIfNeeded();
	await progress.locator("summary").click();
	const complete = progress.getByRole("button", { name: "Complete lesson" });
	await expect(complete).toBeVisible();
	await complete.click();
	await expect(progress.getByRole("status")).toContainText(
		"engagement indicator, not verification",
	);
	await expect(progress.getByRole("button", { name: "Complete lesson" })).toHaveCount(0);
	await page.reload({ waitUntil: "domcontentloaded" });
	await page.locator('details[aria-label="Learning progress for CSS"] summary').click();
	await expect(page.locator('details[aria-label="Learning progress for CSS"]')).toContainText(
		"100% read · Completed",
	);
});

test("legacy unverified completion is cleared without losing reading or quiz data", async ({
	page,
}) => {
	await page.addInitScript(() => localStorage.clear());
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

	const progress = page.getByRole("region", { name: "Learning progress" });
	await expect(progress).toContainText("0/7 lessons");
	await progress.locator("summary").click();
	await expect(progress.getByText("100% read")).toBeVisible();
	await expect(progress.getByText("55% read")).toBeVisible();
	await page.goto("/blogs/python-beginners-guide", {
		waitUntil: "domcontentloaded",
	});
	const pythonProgress = page.locator(
		'details[aria-label="Learning progress for Python"]',
	);
	await pythonProgress.locator("summary").click();
	await expect(pythonProgress).toContainText("2");
	expect(
		await page.evaluate(
			() =>
				JSON.parse(
					localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
				)["python-beginners-guide"].score,
		),
	).toBe(2);
	await expect(pythonProgress).toContainText(
		"Pass the knowledge check (70% or higher)",
	);
	await expect(pythonProgress.getByRole("button", { name: "Complete lesson" })).toHaveCount(0);

	await page.evaluate(() =>
		localStorage.setItem("portfolio-learning-progress-v1", "{bad json"),
	);
	await page.reload({ waitUntil: "domcontentloaded" });
	await expect(page.locator('details[aria-label="Learning progress for Python"]')).toContainText("0% read");
});

test("HTML lesson previews edited markup and saves learning progress", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.addInitScript(() => localStorage.clear());
	await page.goto("/blogs/html-history-and-modern-use", {
		waitUntil: "domcontentloaded",
	});

	const editor = page.getByRole("textbox", { name: "Editable HTML source" });
	await editor.fill(
		'<article><h1>My page</h1><p>Learning by trying.</p><a href="/start">Read more</a></article>',
	);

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
	await check
		.getByRole("button", {
			name: "They automatically add colors and layout",
		})
		.click();
	await expect(check.getByRole("status").last()).toContainText(
		"Not passed yet (1/2)",
	);

	await page.locator("[data-learning-end]").scrollIntoViewIfNeeded();
	const progress = page.locator(
		'details[aria-label="Learning progress for HTML"]',
	);
	await progress.locator("summary").click();
	await expect(progress.getByRole("status")).toContainText(
		"pass the knowledge check",
	);
	await expect(progress.getByRole("button", { name: "Complete lesson" })).toHaveCount(0);

	await check
		.getByRole("button", {
			name: "They communicate the purpose of content to browsers and assistive technology",
		})
		.click();
	await expect(check.getByRole("status").last()).toContainText(
		"Knowledge check passed (2/2)",
	);
	await expect(progress.getByRole("button", { name: "Complete lesson" })).toBeVisible();

	await progress.getByRole("button", { name: "Complete lesson" }).click();
	await expect(progress.getByRole("status")).toContainText(
		"engagement indicator, not proof of mastery",
	);
	await expect
		.poll(() =>
			page.evaluate(() =>
				JSON.parse(
					localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
				)["html-history-and-modern-use"]?.completed,
			),
		)
		.toBe(true);
	const htmlRecord = await page.evaluate(() =>
		JSON.parse(
			localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
		)["html-history-and-modern-use"],
	);
	expect(htmlRecord).toMatchObject({
		readToEnd: true,
		quizPassed: true,
		exerciseCompleted: true,
		completionVerified: true,
	});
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

test("database completion requires a passing quiz and a successful practical query", async ({
	page,
}) => {
	await page.addInitScript(() => localStorage.clear());
	await page.setViewportSize({ width: 430, height: 932 });
	await page.goto("/blogs/databases-and-mysql-guide", {
		waitUntil: "domcontentloaded",
	});

	await page.locator("[data-learning-end]").scrollIntoViewIfNeeded();
	const progress = page.locator(
		'details[aria-label="Learning progress for Databases and MySQL"]',
	);
	await progress.locator("summary").click();
	await expect(progress.getByRole("status")).toContainText(
		"pass the knowledge check",
	);
	await expect(progress.getByRole("status")).toContainText(
		"complete the practical activity",
	);
	await expect(progress.getByRole("button", { name: "Complete lesson" })).toHaveCount(0);

	await page.getByRole("button", { name: "Run sample query" }).click();
	const recordAfterExercise = await page.evaluate(() =>
		JSON.parse(
			localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
		)["databases-and-mysql-guide"],
	);
	expect(recordAfterExercise.exerciseCompleted).toBe(true);

	const check = page.getByRole("region", {
		name: "Tables, keys, and queries",
	});
	await check
		.getByRole("button", { name: "A unique row in its table" })
		.click();
	await check
		.getByRole("button", { name: "Filters which rows are returned" })
		.click();
	await check
		.getByRole("button", { name: "Stores the member's name" })
		.click();
	await expect(check.getByRole("status").last()).toContainText(
		"Not passed yet (2/3)",
	);
	await expect(progress.getByRole("button", { name: "Complete lesson" })).toHaveCount(0);
	await check
		.getByRole("button", { name: "References a member row" })
		.click();
	await expect(check.getByRole("status").last()).toContainText(
		"Knowledge check passed (3/3)",
	);

	await expect(progress.getByRole("button", { name: "Complete lesson" })).toBeVisible();
	await progress.getByRole("button", { name: "Complete lesson" }).click();
	const completedRecord = await page.evaluate(() =>
		JSON.parse(
			localStorage.getItem("portfolio-learning-progress-v1") ?? "{}",
		)["databases-and-mysql-guide"],
	);
	expect(completedRecord).toMatchObject({
		completed: true,
		readToEnd: true,
		quizPassed: true,
		exerciseCompleted: true,
	});
});
