import assert from "node:assert/strict";
import { test } from "node:test";
import Fastify from "fastify";
import { validatorCompiler } from "fastify-type-provider-zod";
import { AppError } from "../../dist/errors/errors.js";
import { gameRoutes } from "../../dist/endpoints/game/routes.js";
import { errorHandler } from "../../dist/errors/errorHandler.js";
import { ValidationError, schemaErrorFormatter } from "../../dist/errors/validationError.js";
import { buyItemSchema, gameSchema, solveMessageSchema } from "../../dist/schemas/endpoints.js";

test("ValidationError formats validation messages and paths", () => {
    const error = new ValidationError([
        { instancePath: "/user/name", params: {}, message: "must be a string" },
        { instancePath: "/profile", params: { missingProperty: "age" }, message: "is required" },
        { instancePath: "/a~1b/~0key", params: {} },
        { instancePath: "", params: {}, message: "invalid root" },
    ]);

    assert.ok(error instanceof AppError);
    assert.equal(error.name, "ValidationError");
    assert.equal(error.statusCode, 400);
    assert.equal(error.message, "Request validation failed");
    assert.equal(error.code, "VALIDATION_ERROR");
    assert.deepEqual(error.details, [
        { path: "user.name", message: "must be a string" },
        { path: "profile.age", message: "is required" },
        { path: "a/b.~key", message: "Invalid value" },
        { path: "", message: "invalid root" },
    ]);
});

test("schemaErrorFormatter creates a ValidationError", () => {
    const error = schemaErrorFormatter([
        { instancePath: "", params: { missingProperty: "gameId" }, message: "is required" },
    ]);

    assert.ok(error instanceof ValidationError);
    assert.deepEqual(error.details, [{ path: "gameId", message: "is required" }]);
});

test("ValidationError ignores non-string missing properties and accepts an empty list", () => {
    const error = new ValidationError([
        { instancePath: "/user", params: { missingProperty: null }, message: "invalid" },
    ]);

    assert.deepEqual(error.details, [{ path: "user", message: "invalid" }]);
    assert.deepEqual(new ValidationError([]).details, []);
});

test("game route schemas require string parameters", () => {
    for (const [schema, params] of [
        [gameSchema, { gameId: 123 }],
        [solveMessageSchema, { gameId: "game1", adId: 123 }],
        [buyItemSchema, { gameId: "game1", itemId: 123 }],
    ]) {
        assert.equal(schema.params.safeParse(params).success, false);
    }
    for (const gameId of ["", ".", "..", "игра"]) {
        assert.equal(gameSchema.params.safeParse({ gameId }).success, false);
    }
});

test("game routes validate alphanumeric parameters", async (t) => {
    const app = Fastify({ schemaErrorFormatter });
    t.after(() => app.close());
    app.setValidatorCompiler(validatorCompiler);
    app.setErrorHandler(errorHandler);
    const api = {
        getMessages: t.mock.fn(async () => []),
        solveMessage: t.mock.fn(async () => ({ success: true })),
        buyItem: t.mock.fn(async () => ({ shoppingSuccess: true })),
    };
    app.decorate("gameApi", api);
    app.register(gameRoutes);

    for (const [method, url, path] of [
        ["GET", "/game/bad-id/messages", "gameId"],
        ["POST", "/game/game1/solve/bad%2Fid", "adId"],
        ["GET", "/game/game1/shop/buy/item%3F1", "itemId"],
    ]) {
        const response = await app.inject({ method, url });
        assert.equal(response.statusCode, 400);
        assert.deepEqual(response.json(), {
            message: "Request validation failed",
            code: "VALIDATION_ERROR",
            details: [{ path, message: "Must contain only Latin letters and digits" }],
        });
    }
    assert.equal(api.getMessages.mock.callCount(), 0);
    assert.equal(api.solveMessage.mock.callCount(), 0);
    assert.equal(api.buyItem.mock.callCount(), 0);

    for (const [method, url] of [
        ["GET", "/game/game123/messages"],
        ["POST", "/game/game1/solve/123"],
        ["GET", "/game/game1/shop/buy/item1"],
    ]) {
        const response = await app.inject({ method, url });
        assert.equal(response.statusCode, 200);
    }
    assert.deepEqual(api.getMessages.mock.calls[0].arguments, ["game123"]);
    assert.deepEqual(api.solveMessage.mock.calls[0].arguments, ["game1", "123"]);
    assert.deepEqual(api.buyItem.mock.calls[0].arguments, ["game1", "item1"]);
});
