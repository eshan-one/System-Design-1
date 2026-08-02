// estimate.js
// Core back-of-the-envelope math: DAU, QPS, peak QPS, and storage.
// See profiles.js for real-world app assumptions, and run.js to try them.

const BYTES = {
  KB: 1_000,
  MB: 1_000_000,
  GB: 1_000_000_000,
  TB: 1_000_000_000_000,
  PB: 1_000_000_000_000_000,
};

function calculateDAU(mau, dailyActivePercent) {
  return mau * dailyActivePercent;
}

function calculateQPS(dau, actionsPerUserPerDay) {
  const totalActionsPerDay = dau * actionsPerUserPerDay;
  const secondsPerDay = 24 * 3600;
  return totalActionsPerDay / secondsPerDay;
}

function calculatePeakQPS(qps, peakMultiplier = 2) {
  return qps * peakMultiplier;
}

function calculateStorage(
  dau,
  actionsPerUserPerDay,
  mediaPercent,
  avgMediaSizeBytes,
  retentionYears,
) {
  const dailyMediaActions = dau * actionsPerUserPerDay * mediaPercent;
  const dailyStorageBytes = dailyMediaActions * avgMediaSizeBytes;
  const totalStorageBytes = dailyStorageBytes * 365 * retentionYears;

  return {
    dailyStorageTB: dailyStorageBytes / BYTES.TB,
    totalStoragePB: totalStorageBytes / BYTES.PB,
  };
}

// runs the full pipeline for a single app "profile" object,
// instead of hardcoding one product's numbers into the script.
function estimate(profile) {
  const dau = calculateDAU(profile.mau, profile.dailyActivePercent);
  const qps = calculateQPS(dau, profile.actionsPerUserPerDay);
  const peakQPS = calculatePeakQPS(qps);
  const storage = calculateStorage(
    dau,
    profile.actionsPerUserPerDay,
    profile.mediaPercent,
    profile.avgMediaSizeBytes,
    profile.retentionYears,
  );

  return {
    name: profile.name,
    dau: Math.round(dau),
    qps: Math.round(qps),
    peakQPS: Math.round(peakQPS),
    dailyStorageTB: Number(storage.dailyStorageTB.toFixed(2)),
    totalStoragePB: Number(storage.totalStoragePB.toFixed(2)),
  };
}

module.exports = {
  BYTES,
  calculateDAU,
  calculateQPS,
  calculatePeakQPS,
  calculateStorage,
  estimate,
};
