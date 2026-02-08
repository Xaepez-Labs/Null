export type AnalyticsStatsDTO = {
    totalExperiments: number;
    totalNullResults: number;
    totalUsers: number;
    totalReviews: number;
    nullResultRate: number;
};

export type ActivityDTO = {
    date: string;
    count: number;
};
