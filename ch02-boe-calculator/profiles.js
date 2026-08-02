// profiles.js
// Assumptions for each app: approximate real-world MAU figures paired with
// illustrative engagement numbers. Like the book's own Twitter example,
// these are for practicing the math, not official company data.
//
// Fields:
//   mau                   monthly active users
//   dailyActivePercent    fraction of MAU active on a given day
//   actionsPerUserPerDay  the "write/read action" that drives QPS for this app
//   mediaPercent          fraction of those actions that also produce stored data
//   avgMediaSizeBytes     average size of that stored data
//   retentionYears        how long stored data is kept

module.exports = [
  {
    name: 'Twitter (book example)',
    mau: 300_000_000,
    dailyActivePercent: 0.5,
    actionsPerUserPerDay: 2, // tweets/day
    mediaPercent: 0.10,
    avgMediaSizeBytes: 1_000_000, // 1 MB
    retentionYears: 5,
  },
  {
    name: 'Instagram',
    mau: 2_000_000_000,
    dailyActivePercent: 0.40,
    actionsPerUserPerDay: 4, // posts, stories, reels combined
    mediaPercent: 0.50, // Instagram is overwhelmingly visual
    avgMediaSizeBytes: 2_000_000, // 2 MB avg, photo-weighted
    retentionYears: 5,
  },
  {
    name: 'WhatsApp',
    mau: 3_000_000_000,
    dailyActivePercent: 0.75, // near-daily use
    actionsPerUserPerDay: 40, // messages sent
    mediaPercent: 0.05, // photos/voice notes/videos
    avgMediaSizeBytes: 500_000, // 500 KB avg
    retentionYears: 1, // media isn't retained server-side long term (E2E encrypted)
  },
  {
    name: 'YouTube (views -> QPS)',
    mau: 2_500_000_000,
    dailyActivePercent: 0.40,
    actionsPerUserPerDay: 5, // video views/starts
    mediaPercent: 0, // views don't consume storage; uploads modeled separately below
    avgMediaSizeBytes: 0,
    retentionYears: 5,
  },
  {
    name: 'YouTube (uploads -> storage)',
    mau: 2_500_000_000,
    dailyActivePercent: 0.40,
    actionsPerUserPerDay: 0.001, // ~0.1% of DAU uploads a video that day
    mediaPercent: 1, // every "action" here is already an upload
    avgMediaSizeBytes: 300_000_000, // 300 MB avg video
    retentionYears: 5,
  },
  {
    name: 'LinkedIn',
    mau: 1_300_000_000,
    dailyActivePercent: 0.25, // lower daily stickiness than social/messaging apps
    actionsPerUserPerDay: 3, // feed interactions, posts, connects
    mediaPercent: 0.05,
    avgMediaSizeBytes: 300_000, // image/document attachment
    retentionYears: 5,
  },
  {
    name: 'Gmail',
    mau: 1_800_000_000,
    dailyActivePercent: 0.60,
    actionsPerUserPerDay: 10, // emails sent
    mediaPercent: 0.20, // emails with an attachment
    avgMediaSizeBytes: 200_000,
    retentionYears: 5,
  },
  {
    name: 'Google Maps',
    mau: 2_000_000_000,
    dailyActivePercent: 0.35,
    actionsPerUserPerDay: 4, // searches/navigation requests
    mediaPercent: 0, // storage here is dominated by map tile/imagery data, not user actions
    avgMediaSizeBytes: 0,
    retentionYears: 5,
  },
  {
    name: 'Swiggy',
    mau: 15_100_000, // India food delivery, monthly transacting users
    dailyActivePercent: 0.15, // ordering isn't a daily habit for most users
    actionsPerUserPerDay: 8, // browsing, searching, cart actions
    mediaPercent: 0.06, // fraction resulting in a completed order (small JSON record, not media)
    avgMediaSizeBytes: 5_000, // ~5 KB order record
    retentionYears: 5,
  },
];
