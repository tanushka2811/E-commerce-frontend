import assert from "node:assert/strict";
import { api, makeStore } from "../lib/api";
import { Products } from "../lib/contracts";
async function main() {
  const original = global.fetch;
  const store = makeStore();
  let requests = 0;
  let broken = false;
  global.fetch = async () => {
    requests++;
    return broken
      ? Response.json({ message: "unavailable" }, { status: 503 })
      : Response.json({ items: [], nextCursor: null });
  };
  try {
    const load = (size: string) =>
      store.dispatch(api.endpoints.getProducts.initiate({ size }));
    await Promise.all([load("m"), load(" M ")]);
    assert.equal(requests, 1);
    await load("S");
    assert.equal(requests, 2);
    broken = true;
    const query = load("L");
    assert((await query).isError);
    broken = false;
    assert((await query.refetch()).isSuccess);
    assert.equal(requests, 4);
    assert.deepEqual(makeStore().getState().api.queries, {});
    assert(!Products.safeParse({ items: "bad" }).success);
    console.log("Cache isolation, normalization and retry passed");
  } finally {
    global.fetch = original;
    store.dispatch(api.util.resetApiState());
  }
}
main();
