// Application constants

// Date settings
export const DEFAULT_TASK_DURATION_DAYS = 7;

// Tree settings
export const TREE_HEIGHT = 600;
export const TREE_INDENT = 24;
export const TREE_ROW_HEIGHT = 40;
export const TREE_OVERSCAN_COUNT = 10;

// Performance settings
export const QUERY_STALE_TIME = 60 * 1000; // 1 minute
export const QUERY_GC_TIME = 10 * 60 * 1000; // 10 minutes
export const QUERY_RETRY_COUNT = 2;
export const QUERY_RETRY_DELAY = (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000);

// Validation
export const MAX_NODE_NAME_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 500;