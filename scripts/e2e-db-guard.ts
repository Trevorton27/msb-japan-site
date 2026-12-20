// CI runs this before syncing the schema or seeding, so the db guard
// checks the target database before anything writes to it.
import { assertSafeDatabase } from "../tests/e2e/db-guard";

assertSafeDatabase();
console.log("[e2e db guard] Target database confirmed.");
