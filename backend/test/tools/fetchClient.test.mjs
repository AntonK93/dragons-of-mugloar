import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { GameApiError } from "../../dist/errors/gameApiError.js";
import { FetchClientBuilder } from "../../dist/tools/fetchClient.js";
import { logger } from "../../dist/tools/logger.js";

test("FetchClientBuilder creates a client that resolves URLs and validates JSON", async (t) => {
    const fetch = t.mock.method(
        globalThis,
        "fetch",
        async () => new globalThis.Response(JSON.stringify({ value: 42 })),
    );
    const timeout = t.mock.method(
        globalThis.AbortSignal,
        "timeout",
        () => new globalThis.AbortController().signal,
    );
    const builder = new FetchClientBuilder()
        .setBaseUrl("https://example.test/api/")
        .setTimeout(1000);
    const client = builder.createClient();
    builder.setBaseUrl("https://other.test/").setTimeout(2000);

    const schema = z.object({ value: z.number() });
    assert.deepEqual(await (await client.get("items")).parseJson(schema), {
        value: 42,
    });
    assert.deepEqual(await (await client.post("game/start")).parseJson(schema), {
        value: 42,
    });

    assert.deepEqual(
        fetch.mock.calls.map(({ arguments: [url, options] }) => [String(url), options.method]),
        [
            ["https://example.test/api/items", "GET"],
            ["https://example.test/api/game/start", "POST"],
        ],
    );
    assert.deepEqual(
        timeout.mock.calls.map((call) => call.arguments),
        [[1000], [1000]],
    );
    assert.ok(fetch.mock.calls[0].arguments[1].signal instanceof globalThis.AbortSignal);
});

test("FetchClientBuilder reports invalid JSON and schema violations", async (t) => {
    const fetch = t.mock.method(
        globalThis,
        "fetch",
        async () => new globalThis.Response("not JSON"),
    );
    const client = new FetchClientBuilder().setBaseUrl("https://example.test/api/").createClient();
    const schema = z.object({ value: z.number() });

    await assert.rejects((await client.get("items")).parseJson(schema), {
        name: "InternalServerError",
        message: "Invalid response JSON format: GET /api/items",
    });

    fetch.mock.mockImplementation(
        async () => new globalThis.Response(JSON.stringify({ value: "invalid" })),
    );
    await assert.rejects((await client.post("items")).parseJson(schema), (error) => {
        assert.equal(error.name, "InternalServerError");
        assert.ok(error.message.includes("Invalid response format: POST /api/items"));
        assert.ok(error.message.includes('"path":"value"'));
        return true;
    });
});

test("FetchClientBuilder uses the configured error type and truncates logs", async (t) => {
    const body = "x".repeat(1100);
    t.mock.method(globalThis, "fetch", async () => new globalThis.Response(body, { status: 410 }));
    const logError = t.mock.method(logger, "error", () => {});
    const client = new FetchClientBuilder()
        .setBaseUrl("https://user:password@example.test/api/")
        .setErrorConstructor(GameApiError)
        .createClient();

    await assert.rejects(client.get("game?token=secret"), (error) => {
        assert.ok(error instanceof GameApiError);
        assert.equal(error.apiStatus, 410);
        assert.equal(error.statusCode, 410);
        assert.equal(error.message, "Game Api Error");
        assert.equal(error.code, "GAME_OVER");
        return true;
    });
    const [message] = logError.mock.calls[0].arguments;
    assert.ok(message.includes("HTTP GET https://example.test/api/game failed with status 410"));
    assert.ok(message.includes("x".repeat(1000)));
    assert.ok(!message.includes("x".repeat(1001)));
    assert.ok(!message.includes("password"));
    assert.ok(!message.includes("secret"));
});

test("FetchClientBuilder reports an unreadable error response", async (t) => {
    const response = new globalThis.Response("body", { status: 500 });
    t.mock.method(response, "text", async () => {
        throw new Error("Read failed");
    });
    t.mock.method(globalThis, "fetch", async () => response);
    const logError = t.mock.method(logger, "error", () => {});
    const client = new FetchClientBuilder().setBaseUrl("https://example.test/").createClient();

    await assert.rejects(client.post("items"), {
        name: "InternalServerError",
        message: "Unable to read response body: Read failed",
    });
    assert.match(logError.mock.calls[0].arguments[0], /Unable to read response body: Read failed/);
});

test("FetchClientBuilder propagates network errors and timeouts", async (t) => {
    const networkError = new Error("Network unavailable");
    const fetch = t.mock.method(globalThis, "fetch", async () => {
        throw networkError;
    });

    const client = new FetchClientBuilder()
        .setBaseUrl("https://example.test/")
        .setTimeout(10)
        .createClient();

    await assert.rejects(client.get("items"), (error) => error === networkError);
    fetch.mock.mockImplementation(
        async (_url, { signal }) =>
            new Promise((_, reject) => {
                signal.addEventListener("abort", () => reject(signal.reason), {
                    once: true,
                });
            }),
    );
    const keepAlive = globalThis.setTimeout(() => {}, 1000);
    try {
        await assert.rejects(client.get("items"), { name: "TimeoutError" });
    } finally {
        globalThis.clearTimeout(keepAlive);
    }
});

test("FetchClientBuilder limits concurrent requests and continues after errors", async (t) => {
    const error = new Error("Network unavailable");
    const firstResponse = Promise.withResolvers();
    const secondResponse = Promise.withResolvers();
    let calls = 0;
    const fetch = t.mock.method(globalThis, "fetch", () => {
        calls++;
        if (calls === 1) {
            return firstResponse.promise;
        }
        if (calls === 2) {
            return secondResponse.promise;
        }
        return Promise.resolve(new globalThis.Response("ok"));
    });
    const timeout = t.mock.method(
        globalThis.AbortSignal,
        "timeout",
        () => new globalThis.AbortController().signal,
    );
    const builder = new FetchClientBuilder()
        .setBaseUrl("https://example.test/")
        .setMaxConcurrentRequests(2);
    const client = builder.createClient();
    builder.setMaxConcurrentRequests(1);
    const flush = () => new Promise((resolve) => globalThis.setImmediate(resolve));
    const first = client.get("first");
    const second = client.get("second");
    const third = client.get("third");
    const firstRejection = assert.rejects(first, (reason) => reason === error);

    try {
        await flush();
        assert.equal(fetch.mock.callCount(), 2);
        assert.equal(timeout.mock.callCount(), 2);
        firstResponse.reject(error);
        await firstRejection;
        await third;
        assert.equal(fetch.mock.callCount(), 3);
        assert.equal(timeout.mock.callCount(), 3);
    } finally {
        firstResponse.reject(error);
        secondResponse.resolve(new globalThis.Response("ok"));
        await firstRejection;
    }
    await second;
});

test("FetchClientBuilder rejects invalid concurrency limits", () => {
    const builder = new FetchClientBuilder();
    for (const limit of [0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
        assert.throws(() => builder.setMaxConcurrentRequests(limit), {
            name: "RangeError",
            message: "Maximum concurrent requests must be a positive safe integer",
        });
    }
});

test("FetchClientBuilder rejects invalid max requests per interval limits", () => {
    const builder = new FetchClientBuilder();
    for (const limit of [0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
        assert.throws(() => builder.setMaxRequestsPerInterval(limit), {
            name: "RangeError",
            message: "Maximum requests per interval must be a positive safe integer",
        });
    }
});

test("FetchClientBuilder applies rate limiting with maxRequestsPerInterval", async (t) => {
    t.mock.method(
        globalThis,
        "fetch",
        async () => new globalThis.Response(JSON.stringify({ value: 42 })),
    );
    t.mock.method(globalThis.AbortSignal, "timeout", () => new globalThis.AbortController().signal);

    const client = new FetchClientBuilder()
        .setBaseUrl("https://example.test/api/")
        .setMaxConcurrentRequests(10)
        .setMaxRequestsPerInterval(2)
        .createClient();

    const schema = z.object({ value: z.number() });
    const startTime = Date.now();

    const requests = [];
    for (let i = 0; i < 4; i++) {
        requests.push(client.get("items"));
    }

    const results = await Promise.all(requests);
    const duration = Date.now() - startTime;

    for (const result of results) {
        assert.deepEqual(await result.parseJson(schema), { value: 42 });
    }

    assert.ok(duration >= 60000, `Rate limit should enforce interval, got ${duration}ms`);
});
