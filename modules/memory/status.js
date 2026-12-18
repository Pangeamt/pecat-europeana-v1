// DAAIT build status for TMs and glossaries (GET /memory/{id} and
// /glossary/{id} return it as `status`). Stored locally as a plain string —
// same approach as Document.status — so a new DAAIT state needs no migration.
export const MEMORY_ASSET_STATUS = {
  NOT_STARTED: "NOT_STARTED",
  SCHEDULED: "SCHEDULED",
  IN_PROGRESS: "IN_PROGRESS",
  REBUILDING: "REBUILDING",
  SUCCESS: "SUCCESS",
  FAILED: "FAILED",
};

export const MEMORY_ASSET_STATUSES = Object.values(MEMORY_ASSET_STATUS);

// Only a SUCCESS asset can be attached to a profile or a document.
export const MEMORY_ASSET_READY_STATUS = MEMORY_ASSET_STATUS.SUCCESS;

// Final states: the status worker stops polling DAAIT once one is reached.
export const MEMORY_ASSET_FINAL_STATUSES = [
  MEMORY_ASSET_STATUS.SUCCESS,
  MEMORY_ASSET_STATUS.FAILED,
];

export function isFinalMemoryAssetStatus(status) {
  return MEMORY_ASSET_FINAL_STATUSES.includes(status);
}

// A TM/glossary row is created BEFORE its upload to DAAIT finishes (a large
// TMX takes minutes), so for a while DAAIT answers 404 for a perfectly healthy
// asset. Within this window the status worker leaves it alone; only an asset
// DAAIT still does not know after the window is marked FAILED.
export const MISSING_IN_DAAIT_GRACE_MS = 60 * 60 * 1000;

/**
 * True when a 404 from DAAIT means the asset is really gone (FAILED), false
 * while it may still be on its way (created less than the grace window ago).
 * A row without a valid `createdAt` is treated as old.
 */
export function isMissingInDaaitFinal(createdAt, now = Date.now()) {
  const created = createdAt ? new Date(createdAt).getTime() : NaN;
  if (!Number.isFinite(created)) return true;
  return now - created >= MISSING_IN_DAAIT_GRACE_MS;
}
