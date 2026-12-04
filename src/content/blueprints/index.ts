import { defineBlueprint } from "./types";
import intelligentInboxData from "./intelligent-inbox.json";
import intelligentInboxLayout from "./intelligent-inbox.layout";
import intelligentCrmData from "./intelligent-crm.json";
import intelligentCrmLayout from "./intelligent-crm.layout";
import viralReelEngineData from "./viral-reel-engine.json";
import viralReelEngineLayout from "./viral-reel-engine.layout";
import applicantTrackingData from "./applicant-tracking.json";
import applicantTrackingLayout from "./applicant-tracking.layout";
import bookingPageData from "./booking-page.json";
import bookingPageLayout from "./booking-page.layout";
import voiceToTextData from "./voice-to-text.json";
import voiceToTextLayout from "./voice-to-text.layout";
import contentResearchData from "./content-research-engine.json";
import contentResearchLayout from "./content-research-engine.layout";
import boringGameData from "./boring-game-app.json";
import boringGameLayout from "./boring-game-app.layout";
import aiHeadquartersData from "./ai-headquarters.json";
import aiHeadquartersLayout from "./ai-headquarters.layout";
import companyBrainData from "./company-brain.json";
import companyBrainLayout from "./company-brain.layout";
import gtmEngineerData from "./ai-gtm-engineer.json";
import gtmEngineerLayout from "./ai-gtm-engineer.layout";
import marketingDeptData from "./ai-marketing-department.json";
import marketingDeptLayout from "./ai-marketing-department.layout";
import aiCeoData from "./ai-ceo.json";
import aiCeoLayout from "./ai-ceo.layout";
import smeCrmData from "./sme-sales-crm.json";
import smeCrmLayout from "./sme-sales-crm.layout";
import teamPerformanceData from "./team-performance.json";
import teamPerformanceLayout from "./team-performance.layout";
import linkedinBridgeData from "./linkedin-bridge.json";
import linkedinBridgeLayout from "./linkedin-bridge.layout";

// Registry of build blueprints. To add one: drop <build>.json and
// <build>.layout.ts in this folder, register the pair below, then set
// `blueprint: "<id>"` on the build in src/content/site.ts.
export const blueprints = {
  intelligentInbox: defineBlueprint(intelligentInboxData, intelligentInboxLayout),
  intelligentCrm: defineBlueprint(intelligentCrmData, intelligentCrmLayout),
  viralReelEngine: defineBlueprint(viralReelEngineData, viralReelEngineLayout),
  applicantTracking: defineBlueprint(applicantTrackingData, applicantTrackingLayout),
  bookingPage: defineBlueprint(bookingPageData, bookingPageLayout),
  voiceToText: defineBlueprint(voiceToTextData, voiceToTextLayout),
  contentResearch: defineBlueprint(contentResearchData, contentResearchLayout),
  boringGame: defineBlueprint(boringGameData, boringGameLayout),
  aiHeadquarters: defineBlueprint(aiHeadquartersData, aiHeadquartersLayout),
  companyBrain: defineBlueprint(companyBrainData, companyBrainLayout),
  gtmEngineer: defineBlueprint(gtmEngineerData, gtmEngineerLayout),
  marketingDept: defineBlueprint(marketingDeptData, marketingDeptLayout),
  aiCeo: defineBlueprint(aiCeoData, aiCeoLayout),
  smeCrm: defineBlueprint(smeCrmData, smeCrmLayout),
  teamPerformance: defineBlueprint(teamPerformanceData, teamPerformanceLayout),
  linkedinBridge: defineBlueprint(linkedinBridgeData, linkedinBridgeLayout),
};

export type BlueprintId = keyof typeof blueprints;
