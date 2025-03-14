export const AdvConfig = {
  createAdv: '/adverts/create-campaign/',
  getCampaigns: '/adverts/campaigns',
  getOneCampaign: '/adverts/campaign/',
  editAdv: '/adverts/campaign/',
  getCampaignStatistics: '/adverts/campaign/statistics/?campaign_id=',
  stopCampaign: '/adverts/stop-campaign/?campaign_id='
} as const;
