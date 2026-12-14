// Ore quotas (FR-ACH-01, requirements 04 section 12): permanent value buffs per ore.

export const QUOTAS = Object.freeze({
  copper: [60, 200], iron: [50, 150], silver: [40, 120], gold: [25, 80], crystal: [12, 40], fossil: [10, 30],
});

export const QUOTA_BUFF = 0.10; // +10% value per tier reached
